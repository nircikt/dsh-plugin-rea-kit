/**
 * What the engine can answer, per target, and what each answer costs.
 *
 * Transcribed from upstream `docs/reference/supported-targets.md` (REA 7.0.0,
 * read 2026-12-04). Only tool names that appear in upstream's generated catalog
 * are listed as `tools`; everything else stays prose so the plugin never invents
 * a call the server would reject.
 */

export const TARGETS = {
  native: {
    label: 'Native binaries (PE / ELF / Mach-O)',
    returns: 'pseudocode, assembly, strings, symbols, calls and references',
    requires: 'a deep-analysis provider: Ghidra (GHIDRA_INSTALL_DIR), Hopper (macOS), IDA (licensed), or Kuna',
    tools: ['open_binary', 'binary_session', 'list_procedures', 'list_segments', 'list_strings', 'analyze_function', 'inspect_native_instruction', 'trace_native_values', 'get_evidence_bundle'],
    checks: ['ghidra', 'java'],
    notes: [
      'Pseudocode is decompiler output, not original source; identifiers, macros and types are gone.',
      'On a host without a provider the static inspectors still work (hardening, imports, DWARF, dependencies) — they just do not decompile.',
    ],
  },
  android: {
    label: 'Android APKs / devices',
    returns: 'manifest declarations, classes, decompiled methods and references; device, package and log inspection over adb',
    requires: 'a full JDK + headless JADX for decompilation; adb for device work; Apktool for resource decoding',
    tools: ['inspect_apk_signature'],
    checks: ['java', 'jadx', 'adb', 'apktool'],
    notes: [
      'APK signatures, Flutter metadata and static manifest parsing need no engine at all.',
      'On Windows the Apktool launcher must be something Node can exec directly — a .bat cannot be, so resources stay unavailable while JADX works.',
    ],
  },
  web: {
    label: 'JavaScript / Electron / websites',
    returns: 'modules, imports, source maps, routes, IPC boundaries, native add-ons; page structure and network observations',
    requires: 'Node + npm only for static JS; a Chrome-family browser for live observation',
    tools: ['get_evidence_bundle'],
    checks: ['browser'],
    notes: [
      'Entirely engine-free: this is the fastest path to a first useful answer.',
      'Pass an extracted directory or an ASAR; the analysis reads, it does not run, the app.',
    ],
  },
  dotnet: {
    label: '.NET assemblies',
    returns: 'metadata, CIL instructions, declared native dependencies and build comparisons',
    requires: 'nothing (static only); ILSpy widens the output',
    tools: [],
    checks: ['ilspy'],
    notes: ['Static-only: no execution, no debugger.'],
  },
  game: {
    label: 'Game internals (Unity / IL2CPP / native)',
    returns: 'IL2CPP metadata (type and method names, index ranges), archive inventories, native analysis handoffs',
    requires: 'IL2CPP and Godot/tar/ar parsing are built in; native work needs a provider',
    tools: ['open_binary'],
    checks: ['ghidra'],
    notes: [
      'Version 108 metadata gets a partial header only — expect to fall back to dumping from a running process.',
      'Pointer scans and live memory editing are not REA features; use Cheat Engine or Frida beside it.',
    ],
  },
  firmware: {
    label: 'Firmware / console ROMs',
    returns: 'regions and extraction results; Switch NSO/NRO, NDS, N64, Mega Drive headers; UEFI/NVAR',
    requires: 'bundled UEFI/NVAR and console header parsers; Binwalk or Unblob on Linux for extraction',
    tools: [],
    checks: ['binwalk'],
    notes: ['Nothing is decrypted and nothing is executed.', 'Extraction tooling is gated to Linux upstream.'],
  },
  malware: {
    label: 'Untrusted samples / triage',
    returns: 'headers, imports, hardening flags, YARA matches from caller-supplied rules, packet and crash records',
    requires: 'static inspection is built in; YARA needs yara 4.x; pcap needs tshark',
    tools: ['get_evidence_bundle'],
    checks: ['tshark'],
    notes: [
      'Keep the engine out of the blast radius: analyse copies, in a throwaway directory.',
      'REA does not sandbox the provider it launches — a malicious sample plus a decompiler bug is still a risk.',
    ],
  },
  data: {
    label: 'Captures, databases, signals',
    returns: 'HAR/SAZ request-response maps, pcap endpoints and protocol distribution, SQLite schema and rows, recorded signals',
    requires: 'HAR/SAZ need nothing; pcap needs tshark; signals need sigrok-cli on Linux',
    tools: [],
    checks: ['tshark'],
    notes: ['Node 22 has no SQLite path upstream; use 24.x or 26.x.'],
  },
}

export const TARGET_IDS = Object.keys(TARGETS)

/** Map free text ("apk", "unity game", "jar") onto a target id. */
export function inferTarget(text) {
  const value = String(text ?? '').toLowerCase()
  if (!value) return null
  // Two matchers per rule: ASCII words need boundaries, Chinese tokens do not
  // (JS `\b` never fires between two CJK characters, so `\b固件\b` would miss).
  const rules = [
    ['android', /\b(apk|android|jadx|smali|frida|dex|flutter|aab)\b/, ['安卓', '安卓包', '应用包', '脱壳', '加固']],
    ['dotnet', /\b(dotnet|cil|ilspy|managed|nuget|assembly)\b/, ['.net', '托管代码']],
    ['web', /\b(javascript|electron|asar|website|browser|frontend|nodejs)\b/, ['网页', '网站', '前端', '小程序', '浏览器']],
    ['firmware', /\b(firmware|uefi|bios|rom|nso|nro|nds|n64|mega drive|uart|jtag|spi)\b/, ['固件', '路由', '单片机', '刷机']],
    ['malware', /\b(malware|virus|trojan|ransom|sample|yara|ioc|triage)\b/, ['病毒', '木马', '恶意', '样本', '勒索']],
    ['game', /\b(game|unity|il2cpp|godot|cheat engine|mod)\b/, ['游戏', '外挂', '透视']],
    ['data', /\b(pcap|har|saz|sqlite|capture|signal|logic analyser)\b/, ['抓包', '数据包', '数据库', '逻辑分析']],
    ['native', /\b(binary|exe|dll|so|elf|macho|mach-o|pe32|native|decompil|ghidra|ida|hopper|bin)\b/, ['二进制', '反编译', '驱动']],
  ]
  for (const [id, ascii, zh] of rules) {
    if (ascii.test(value)) return id
    if (zh.some((token) => value.includes(token))) return id
  }
  return null
}
