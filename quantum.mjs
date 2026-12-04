import { bytesToHex, concatHex, encodeAbiParameters, getCreate2Address, hexToBytes, keccak256, stringToHex } from 'viem';

export const ARCHIVE = '/proof/ibm-measurements.json';
export const ARCHIVE_SHA = '0x70f278b95b555fc6b6ea2637169228b81c47fa861afa5c4f3f0938658f802668';
export const ARCHIVE_SOURCE = 'https://raw.githubusercontent.com/humdonsolana/QUBIT/494d82adb6c97b25dae6287e2052d99dcbe927c2/proof/quantum_results.json';
export const JOB = 'db3vkeclf4us73c206fg';
export const BACKEND = 'ibm_marrakesh';
const encoder = new TextEncoder();
const U = { type: 'uint256' }, A = { type: 'address' }, B = { type: 'bytes32' };

export async function sha256(value) {
  const data = typeof value === 'string' ? encoder.encode(value) : value;
  return bytesToHex(new Uint8Array(await crypto.subtle.digest('SHA-256', data)));
}

export async function measurement(raw) {
  const archiveHash = await sha256(raw);
  if (archiveHash !== ARCHIVE_SHA) throw Error('The measurement archive digest does not match.');
  const { job_id, backend, dry_run, n_qubits, n_shots, bitstrings } = JSON.parse(new TextDecoder().decode(raw));
  if (job_id !== JOB || backend !== BACKEND || dry_run !== false || n_qubits !== 16 || n_shots !== 16 ||
      !Array.isArray(bitstrings) || bitstrings.length !== 16 || bitstrings.some(shot => !/^[01]{16}$/.test(shot))) {
    throw Error('The measurement record is invalid.');
  }
  const bytes = '0x' + BigInt('0b' + bitstrings.join('')).toString(16).padStart(64, '0');
  return { archiveHash, sampleHash: await sha256(hexToBytes(bytes)), bitstrings, job: job_id, backend };
}

export async function deriveAddress({ chainId, factory, implementation, creator, metadataURI }, evidence) {
  const metadataHash = await sha256(metadataURI);
  const domain = await sha256('ElysiumMontraQuantumAddress/v1');
  const encoded = encodeAbiParameters([B, U, A, A, B, B, B], [
    domain, BigInt(chainId), factory, creator, metadataHash, evidence.archiveHash, evidence.sampleHash,
  ]);
  const salt = await sha256(hexToBytes(encoded));
  const factorySalt = keccak256(encodeAbiParameters([A, B], [creator, salt]));
  const bytecode = concatHex(['0x3d602d80600a3d3981f3363d3d373d3d3d363d73', implementation, '0x5af43d82803e903d91602b57fd5bf3']);
  return { salt, metadataHash, sum: evidence.sampleHash, token: getCreate2Address({ from: factory, salt: factorySalt, bytecode }) };
}

export function candidateNonce() {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
}
