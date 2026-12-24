import {
  Activity,
  AppWindow,
  Bell,
  BookOpen,
  Bot,
  Box,
  BrainCircuit,
  Camera,
  Car,
  CircuitBoard,
  Cloud,
  Code2,
  Cog,
  Cpu,
  Database,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Film,
  FolderLock,
  Gamepad2,
  Gauge,
  GitBranch,
  Globe,
  HardDrive,
  HeartPulse,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Lock,
  MapPin,
  Mic,
  Microscope,
  Music,
  Network,
  Palette,
  Pill,
  Presentation,
  Printer,
  QrCode,
  Radio,
  Radar,
  Route,
  Satellite,
  ScanLine,
  Search,
  Send,
  Server,
  Shield,
  ShieldAlert,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Sprout,
  Store,
  Tent,
  Terminal,
  TrendingUp,
  Truck,
  UserCheck,
  Users,
  Video,
  Wand2,
  Wifi,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { Project } from '../types/project';

// Crisp custom </> browser window glyph matching the user's attached reference icon
export function BrowserCodeIcon({
  className = 'h-5 w-5',
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 28 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <rect x="2" y="2.5" width="24" height="19" rx="3" />
      <line x1="2" y1="8" x2="26" y2="8" />
      <circle cx="6" cy="5.3" r="0.85" fill="currentColor" stroke="none" />
      <circle cx="8.8" cy="5.3" r="0.85" fill="currentColor" stroke="none" />
      <circle cx="11.6" cy="5.3" r="0.85" fill="currentColor" stroke="none" />
      <polyline points="10.2,12.2 7.5,14.8 10.2,17.4" />
      <polyline points="17.8,12.2 20.5,14.8 17.8,17.4" />
      <line x1="15.1" y1="11.2" x2="12.9" y2="18.4" />
    </svg>
  );
}

// Specific project-to-icon mapping so cards feel individually crafted
export function getProjectIcon(project: Project): LucideIcon {
  const t = project.title.toLowerCase();
  const c = project.category.toLowerCase();

  if (t.includes('truck') || t.includes('black box')) return Truck;
  if (t.includes('simpleesp') || t.includes('ide')) return Terminal;
  if (t.includes('chronos')) return Activity;
  if (t.includes('women safety')) return ShieldAlert;
  if (t.includes('caresaathi')) return HeartPulse;
  if (t.includes('slideforge')) return Presentation;
  if (t.includes('docforge')) return FileText;
  if (t.includes('talentrank') || t.includes('resume')) return UserCheck;
  if (t.includes('groqedit') || t.includes('video')) return Film;
  if (t.includes('roopantar')) return Wand2;
  if (t.includes('indihost')) return Server;
  if (t.includes('tunes') || t.includes('spotify') || t.includes('music')) return Music;
  if (t.includes('shamiyana')) return Tent;
  if (t.includes('xerox') || t.includes('print')) return Printer;
  if (t.includes('inkhouse') || t.includes('store')) return ShoppingBag;
  if (t.includes('auto parts')) return Wrench;
  if (t.includes('paid folder')) return FolderLock;
  if (t.includes('prescription') || t.includes('pharmacy')) return Pill;
  if (t.includes('mediscan')) return ScanLine;
  if (t.includes('meddispense')) return Box;
  if (t.includes('biosense') || t.includes('photonic')) return Microscope;
  if (t.includes('aspireprep') || t.includes('interview')) return Users;
  if (t.includes('study spark')) return BookOpen;
  if (t.includes('bug')) return Zap;
  if (t.includes('isro') || t.includes('infrared')) return Satellite;
  if (t.includes('sentinel')) return Radar;
  if (t.includes('facetrace')) return Camera;
  if (t.includes('datarecover') || t.includes('sd card')) return HardDrive;
  if (t.includes('voice')) return Mic;
  if (t.includes('photo attendance')) return Camera;
  if (t.includes('authentic')) return Shield;
  if (t.includes('kannada') || t.includes('caption')) return Sparkles;
  if (t.includes('circuit') || t.includes('verilog')) return CircuitBoard;
  if (t.includes('pearl') || t.includes('wireless')) return Radio;
  if (t.includes('peek') || t.includes('mechanism')) return Cog;
  if (t.includes('cipher') || t.includes('encrypt')) return KeyRound;
  if (t.includes('air drive')) return Car;
  if (t.includes('fruit slash')) return Gamepad2;
  if (t.includes('pathfinder') || t.includes('dsa')) return Route;
  if (t.includes('refracto')) return Sparkles;
  if (t.includes('bluetooth')) return Wifi;
  if (t.includes('habit') || t.includes('focus')) return Gauge;
  if (t.includes('magazine')) return Layers;
  if (t.includes('stock')) return TrendingUp;
  if (t.includes('github')) return GitBranch;
  if (t.includes('codetoexe')) return FileCode2;
  if (t.includes('fashion')) return Palette;
  if (t.includes('qr')) return QrCode;
  if (t.includes('garden') || t.includes('ecoswap')) return Sprout;
  if (t.includes('compression')) return FileSpreadsheet;
  if (t.includes('celebration')) return Bell;
  if (t.includes('share')) return Globe;
  if (t.includes('remote display')) return Smartphone;
  if (t.includes('chat')) return Bot;
  if (t.includes('activity board')) return BarChartFallback;

  if (c === 'iot') return Cpu;
  if (c === 'ai') return BrainCircuit;
  if (c === 'security') return Lock;
  if (c === 'business') return Store;
  if (c === 'healthcare') return HeartPulse;
  if (c === 'developer tools') return Code2;
  if (c === 'games') return Gamepad2;
  if (c === 'engineering') return Cog;
  if (c === 'learning') return BookOpen;
  if (c === 'client work') return AppWindow;
  return Globe;
}

const BarChartFallback: LucideIcon = Activity;

// Keyword-accurate icon picker for every architecture diagram node
export function getNodeIcon(label: string, sublabel = '', protocol = ''): LucideIcon | 'browser-code' {
  const s = `${label} ${sublabel} ${protocol}`.toLowerCase();

  if (s.includes('browser') || s.includes('html') || s.includes('react') || s.includes('monaco') || s.includes('editor') || s.includes('live slug') || s.includes('website') || s.includes('web cockpit') || s.includes('ui') || s.includes('canvas')) {
    return 'browser-code';
  }
  if (s.includes('telegram') || s.includes('dispatch') || s.includes('alert') || s.includes('send')) return Send;
  if (s.includes('esp32') || s.includes('nodemcu') || s.includes('mcu') || s.includes('firmware') || s.includes('chip') || s.includes('gpio') || s.includes('core engine')) return Cpu;
  if (s.includes('serial') || s.includes('usb') || s.includes('repl') || s.includes('cli') || s.includes('terminal')) return Terminal;
  if (s.includes('wifi') || s.includes('udp') || s.includes('softap') || s.includes('http') || s.includes('bluetooth') || s.includes('wireless') || s.includes('signal')) return Wifi;
  if (s.includes('database') || s.includes('supabase') || s.includes('sql') || s.includes('store') || s.includes('littlefs') || s.includes('vault') || s.includes('queue') || s.includes('flash')) return Database;
  if (s.includes('camera') || s.includes('webcam') || s.includes('photo') || s.includes('portrait') || s.includes('image') || s.includes('pixel') || s.includes('infrared')) return Camera;
  if (s.includes('audio') || s.includes('whisper') || s.includes('voice') || s.includes('mic') || s.includes('music') || s.includes('pcm')) return Mic;
  if (s.includes('video') || s.includes('burn-in') || s.includes('render') || s.includes('frame')) return Video;
  if (s.includes('lock') || s.includes('encrypt') || s.includes('cipher') || s.includes('auth') || s.includes('oauth') || s.includes('key') || s.includes('sha-') || s.includes('audit') || s.includes('crc')) return Lock;
  if (s.includes('shield') || s.includes('safety') || s.includes('sos') || s.includes('trust') || s.includes('guard') || s.includes('custody')) return Shield;
  if (s.includes('gps') || s.includes('location') || s.includes('map')) return MapPin;
  if (s.includes('pdf') || s.includes('docx') || s.includes('pptx') || s.includes('doc') || s.includes('file') || s.includes('xml') || s.includes('zip') || s.includes('export') || s.includes('stl')) return FileText;
  if (s.includes('print') || s.includes('standee')) return Printer;
  if (s.includes('truck') || s.includes('engine') || s.includes('j1939') || s.includes('brake') || s.includes('dpf')) return Truck;
  if (s.includes('kalman') || s.includes('pca') || s.includes('cusum') || s.includes('bayes') || s.includes('cvar') || s.includes('logistic') || s.includes('bm25') || s.includes('tf-idf') || s.includes('model') || s.includes('ai') || s.includes('groq') || s.includes('llm') || s.includes('mediapipe') || s.includes('instantid')) return BrainCircuit;
  if (s.includes('transpil') || s.includes('parser') || s.includes('codec') || s.includes('rice') || s.includes('base91') || s.includes('xerox') || s.includes('fuzzy') || s.includes('compress')) return Code2;
  if (s.includes('search') || s.includes('ocr') || s.includes('scan') || s.includes('check') || s.includes('inspect')) return Search;
  if (s.includes('api') || s.includes('server') || s.includes('route') || s.includes('deploy') || s.includes('cloud')) return Cloud;
  if (s.includes('mobile') || s.includes('android') || s.includes('contact')) return Smartphone;
  if (s.includes('fuse') || s.includes('relay') || s.includes('circuit') || s.includes('power')) return Zap;
  if (s.includes('presentation') || s.includes('slide') || s.includes('presenter')) return Presentation;
  if (s.includes('image') || s.includes('style') || s.includes('png')) return ImageIcon;
  if (s.includes('hard') || s.includes('block') || s.includes('parity') || s.includes('recovery')) return HardDrive;
  if (s.includes('gear') || s.includes('param') || s.includes('mesh') || s.includes('3d')) return Cog;
  return Network;
}
