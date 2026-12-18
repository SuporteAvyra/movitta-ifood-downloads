import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { access, copyFile, mkdir, open, stat, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const assets = [
  { key: 'windows', name: 'Movitta-iFood-Windows.exe', versioned: version => `Movitta-iFood-${version}-win-x64.exe`, signature: 'MZ' },
  { key: 'macArm', name: 'Movitta-iFood-macOS-AppleSilicon.dmg', versioned: version => `Movitta-iFood-${version}-mac-arm64.dmg`, signature: 'koly' },
  { key: 'macIntel', name: 'Movitta-iFood-macOS-Intel.dmg', versioned: version => `Movitta-iFood-${version}-mac-x64.dmg`, signature: 'koly' },
  { key: 'extension', name: 'Movitta-iFood-Extensao.zip', versioned: version => `Movitta-Extensao-iFood-${version}.zip`, signature: 'PK\x03\x04' },
];

export async function prepareDistribution(input, output, version, repository) {
  if (!/^\d+\.\d+\.\d+$/.test(version || '')) throw Error('Informe uma versão estável no formato X.Y.Z.');
  if (!/^[\w.-]+\/[\w.-]+$/.test(repository || '')) throw Error('Informe o repositório no formato conta/nome.');
  if (resolve(input) === resolve(output)) throw Error('Entrada e saída precisam ser pastas diferentes.');
  const selected = [];
  for (const asset of assets) {
    let source;
    for (const name of [asset.versioned(version), asset.name]) {
      const candidate = join(input, name);
      if (await access(candidate).then(() => true, () => false)) { source = candidate; break; }
    }
    if (!source) throw Error(`Pacote ausente: ${asset.versioned(version)}`);
    const { size } = await stat(source);
    if (size < (asset.signature === 'koly' ? 512 : asset.signature.length)) throw Error(`Pacote vazio ou incompleto: ${asset.name}`);
    const file = await open(source, 'r');
    try {
      const bytes = Buffer.alloc(asset.signature.length);
      await file.read(bytes, 0, bytes.length, asset.signature === 'koly' ? size - 512 : 0);
      if (bytes.toString('latin1') !== asset.signature) throw Error(`Formato de pacote inválido: ${asset.name}`);
    } finally { await file.close(); }
    selected.push({ ...asset, source, size });
  }

  await mkdir(output, { recursive: true });
  const manifest = { version, repository, downloads: {} };
  const checksums = [];
  for (const asset of selected) {
    const destination = join(output, asset.name);
    await copyFile(asset.source, destination);
    const hash = createHash('sha256');
    for await (const chunk of createReadStream(destination)) hash.update(chunk);
    const sha256 = hash.digest('hex');
    manifest.downloads[asset.key] = {
      file: asset.name, url: `https://github.com/${repository}/releases/latest/download/${asset.name}`, bytes: asset.size, sha256,
    };
    checksums.push(`${sha256}  ${asset.name}`);
  }
  await writeFile(join(output, 'SHA256SUMS.txt'), checksums.join('\n') + '\n');
  await writeFile(join(output, 'latest.json'), JSON.stringify(manifest, null, 2) + '\n');
  return manifest;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [input, output, version, repository] = process.argv.slice(2);
  if (!input || !output) throw Error('Uso: node scripts/prepare.mjs entrada saida versao conta/repositorio');
  const manifest = await prepareDistribution(input, output, version, repository);
  console.log(`Distribuição ${manifest.version} validada: ${Object.keys(manifest.downloads).length} pacotes.`);
}
