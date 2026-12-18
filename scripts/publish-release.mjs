import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { assets, prepareDistribution } from './prepare.mjs';

const repository = process.env.GITHUB_REPOSITORY;
const tag = process.env.RELEASE_TAG;
if (!/^[\w.-]+\/[\w.-]+$/.test(repository || '') || !/^v\d+\.\d+\.\d+$/.test(tag || '')) throw Error('Repositório ou tag inválidos. Use vX.Y.Z.');
const gh = args => execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 4_000_000 });
const version = tag.slice(1);
// Drafts may not resolve through /releases/tags until their tag is published.
const stable = JSON.parse(gh(['api', `repos/${repository}/releases?per_page=100`]));
const release = stable.find(item => item.tag_name === tag);
if (!release) throw Error('Crie primeiro uma release com essa tag e envie os quatro pacotes.');
if (release.prerelease) throw Error('Uma prévia não pode substituir os downloads estáveis.');
const project = JSON.parse(gh(['api', `repos/${repository}`]));
if (project.private) throw Error('O repositório de distribuição precisa ser público.');
const compare = (a, b) => {
  const left = a.replace(/^v/, '').split('.').map(Number), right = b.replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < 3; i++) if (left[i] !== right[i]) return left[i] - right[i];
  return 0;
};
if (stable.some(item => !item.draft && !item.prerelease && /^v\d+\.\d+\.\d+$/.test(item.tag_name) && compare(item.tag_name, tag) > 0)) throw Error('Uma versão mais recente já foi publicada.');
const root = await mkdtemp(join(tmpdir(), 'movitta-ifood-release-'));
try {
  const input = join(root, 'input'), output = join(root, 'output');
  for (const asset of assets) {
    const name = [asset.versioned(version), asset.name].find(name => release.assets.some(remote => remote.name === name));
    if (!name) throw Error(`A release precisa dos quatro pacotes. Ausente: ${asset.name}`);
    gh(['release', 'download', tag, '--repo', repository, '--pattern', name, '--dir', input]);
  }
  const manifest = await prepareDistribution(input, output, version, repository);
  const checksums = Object.values(manifest.downloads).map(item => ({ name: item.file, digest: `sha256:${item.sha256}` }));
  const { createHash } = await import('node:crypto');
  for (const name of ['latest.json', 'SHA256SUMS.txt']) checksums.push({ name, digest: `sha256:${createHash('sha256').update(await readFile(join(output, name))).digest('hex')}` });
  const changed = checksums.filter(item => !release.assets.some(remote => remote.name === item.name && remote.digest === item.digest));
  if (changed.length) gh(['release', 'upload', tag, '--repo', repository, '--clobber', ...changed.map(item => join(output, item.name))]);
  gh(['release', 'edit', tag, '--repo', repository, '--draft=false', '--latest']);
  console.log(`Publicação concluída: https://github.com/${repository}/releases/tag/${tag}`);
} finally { await rm(root, { recursive: true, force: true }); }
