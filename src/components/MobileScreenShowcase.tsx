import { useState, type ChangeEvent } from 'react';
import {
  Camera,
  Package,
  Home,
  ScanLine,
  BookOpen,
  PenLine,
  Search,
  Plus,
  Minus,
  ChevronRight,
  ArrowUpRight,
  AlertTriangle,
  Check,
  X,
  Grid,
  Sparkles,
  UserPlus,
  QrCode,
  Bell,
  Calendar,
  ChevronLeft,
  Clock,
  Send,
  ArrowDownLeft,
  Wallet,
  Upload,
  Trash2,
  MessageCircle,
  Calculator,
  Copy,
  ShoppingCart,
  HelpCircle,
  TrendingUp,
  Sun,
  Moon,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';
import { MobileScreenId, PlatformOS } from '../data/designSpecData';
import { MascotAvatar, MascotId, MASCOT_OPTIONS } from './MascotAvatar';
import { useThemePreference, type ThemePreference } from '../theme/useThemePreference';
import {
  ActionButton,
  BottomSheet,
  CardHeader,
  Chip,
  EmptyState,
  ErrorState,
  FIELD_INPUT_CLASS,
  FIELD_INPUT_MONO_CLASS,
  ListRow,
  MascotSupportCard,
  ProgressBar,
  ScreenHeader,
  SegmentedControl,
  StatusBadge,
  SurfaceCard,
  TextField,
} from './ui/DesignSystem';

interface NotebookRow {
  id: string;
  name: string;
  qty: number;
  price: number;
  needsReview?: boolean;
}

interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  low: boolean;
  expiresAt?: string;
}

interface RestockItem {
  id: string;
  productId: string;
  name: string;
  sku: string;
  currentStock: number;
  qtyToBuy: number;
  unitCost: number;
}

interface QuickCartLine {
  id: string;
  productId?: string;
  name: string;
  price: number;
  qty: number;
}

interface CashCutRecord {
  id: string;
  expected: number;
  counted: number;
  diff: number;
  time: string;
}

interface FiadoPerson {
  id: string;
  name: string;
  note: string;
  balance: number;
  days: number;
}

const getDatePlusDaysISO = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const getExpiryInfo = (expiresAt?: string): { label: string; urgent: boolean; soon: boolean } | null => {
  if (!expiresAt) return null;
  const parts = expiresAt.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: 'Caducado', urgent: true, soon: true };
  if (diffDays === 0) return { label: 'Caduca hoy', urgent: true, soon: true };
  if (diffDays === 1) return { label: 'Caduca mañana', urgent: true, soon: true };
  if (diffDays <= 5) return { label: `Caduca en ${diffDays} días`, urgent: false, soon: true };
  return { label: `Cad: ${String(parts[2]).padStart(2, '0')}/${String(parts[1]).padStart(2, '0')}`, urgent: false, soon: false };
};

const getPersonInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const AVATAR_WARM_TONES = [
  'bg-surface-muted text-text-primary border border-border',
  'bg-brand-soft text-brand border border-brand/20',
];

const getAvatarToneClass = (seed: string): string => {
  let sum = 0;
  for (let i = 0; i < seed.length; i += 1) {
    sum += seed.charCodeAt(i);
  }
  return AVATAR_WARM_TONES[sum % AVATAR_WARM_TONES.length];
};

const getCategoryDotClass = (category: string): string => {
  const normalized = category.trim().toLowerCase();
  if (normalized.includes('lácteo') || normalized.includes('lacteo')) return 'bg-info';
  if (normalized.includes('bebida')) return 'bg-success';
  if (normalized.includes('panader')) return 'bg-warning';
  if (normalized.includes('grano')) return 'bg-text-secondary';
  if (normalized.includes('despensa')) return 'bg-text-primary';
  return 'bg-text-muted';
};

const INITIAL_NOTEBOOK_ROWS: NotebookRow[] = [
  { id: 'n1', name: 'Aceite Oliva Virgen 1L', qty: 24, price: 145.0 },
  { id: 'n2', name: 'Vino Tinto Crianza 75cl', qty: 12, price: 182.0 },
  { id: 'n3', name: 'Queso Manchego Curado', qty: 10, price: 228.0, needsReview: true },
  { id: 'n4', name: 'Arroz Bomba 1kg', qty: 30, price: 49.0 },
  { id: 'n5', name: 'Miel de Azahar 500g', qty: 18, price: 76.0 },
];

const INVENTORY_ITEMS: InventoryItem[] = [
  { id: 'i1', sku: 'LCT-014', name: 'Leche Entera Orgánica 1L', category: 'Lácteos', stock: 3, price: 28.5, low: true, expiresAt: getDatePlusDaysISO(2) },
  { id: 'i2', sku: 'CAF-008', name: 'Café Molido Mountain 340g', category: 'Despensa', stock: 14, price: 135.0, low: false },
  { id: 'i3', sku: 'BEB-102', name: 'Refresco Vidrio 355ml', category: 'Bebidas', stock: 28, price: 22.0, low: false },
  { id: 'i4', sku: 'PAN-003', name: 'Pan Blanco Grande 800g', category: 'Panadería', stock: 2, price: 46.0, low: true, expiresAt: getDatePlusDaysISO(4) },
  { id: 'i5', sku: 'ACE-021', name: 'Aceite Oliva Virgen 1L', category: 'Despensa', stock: 24, price: 145.0, low: false },
  { id: 'i6', sku: 'ARR-019', name: 'Arroz Bomba 1kg', category: 'Granos', stock: 0, price: 49.0, low: true },
];

const INITIAL_FIADOS: FiadoPerson[] = [
  { id: 'f1', name: 'Carlos Mendoza', note: 'Casa esquina · Tel 55 4821 9012', balance: 485.0, days: 18 },
  { id: 'f2', name: 'Marta Guadalupe Ruiz', note: 'Taller costura · Tel 55 3910 4421', balance: 210.5, days: 5 },
  { id: 'f3', name: 'Jorge Luis Ortega', note: 'Vecino edificio B', balance: 142.0, days: 2 },
];

type DashboardPeriod = 'day' | 'week' | 'month';
type CalendarEventType = 'cita' | 'recordatorio' | 'festivo' | 'feriado';

interface CalendarEvent {
  id: string;
  month: number; // 0 = Enero ... 10 = Noviembre ... 11 = Diciembre (2026)
  day: number;
  title: string;
  type: CalendarEventType;
  time?: string;
}

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const MONTH_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [
  { id: 'c0', month: 9, day: 31, title: 'Día festivo · Víspera Todos Santos', type: 'festivo', time: 'Todo el día' },
  { id: 'c1', month: 10, day: 20, title: 'Feriado oficial · Horario reducido', type: 'feriado', time: 'Todo el día' },
  { id: 'c2', month: 10, day: 25, title: 'Cita proveedor Lácteos del Valle', type: 'cita', time: '10:00' },
  { id: 'c3', month: 10, day: 28, title: 'Día festivo · Festival colonia', type: 'festivo', time: 'Todo el día' },
  { id: 'c4', month: 10, day: 30, title: 'Recordatorio · Cobro Carlos Mendoza', type: 'recordatorio', time: '13:00' },
  { id: 'c5', month: 10, day: 30, title: 'Cita entrega pedido Café Mountain', type: 'cita', time: '17:30' },
  { id: 'c6', month: 11, day: 12, title: 'Día festivo · Proveedores medio día', type: 'festivo', time: '09:00' },
  { id: 'c7', month: 11, day: 25, title: 'Feriado oficial · Navidad', type: 'feriado', time: 'Todo el día' },
];

type TxType = 'Efectivo' | 'Transf. / Tarjeta' | 'Fiado' | 'Compra';

interface TransactionItem {
  id: string;
  folio: string;
  title: string;
  time: string;
  method: TxType;
  amount: number;
  isIncome: boolean;
  isAbono?: boolean;
}

const INITIAL_TRANSACTIONS: TransactionItem[] = [
  { id: 't1', folio: 'V-1048', title: 'Venta en mostrador · 4 productos', time: '30 Nov · 16:42', method: 'Efectivo', amount: 253.5, isIncome: true },
  { id: 't2', folio: 'V-1047', title: 'Cobro CoDi · Café y Pan', time: '30 Nov · 15:18', method: 'Transf. / Tarjeta', amount: 181.0, isIncome: true },
  { id: 't3', folio: 'F-0312', title: 'Abono Marta Guadalupe Ruiz', time: '30 Nov · 14:05', method: 'Efectivo', amount: 150.0, isIncome: true, isAbono: true },
  { id: 't4', folio: 'V-1046', title: 'Fiado · Carlos Mendoza', time: '30 Nov · 12:30', method: 'Fiado', amount: 185.0, isIncome: true },
  { id: 't5', folio: 'C-0089', title: 'Compra · Leche Entera Orgánica 1L (30 ud)', time: '30 Nov · 10:15', method: 'Compra', amount: 680.0, isIncome: false },
  { id: 't6', folio: 'C-0088', title: 'Compra · Aceite Oliva Virgen 1L (24 ud)', time: '28 Nov · 09:30', method: 'Compra', amount: 2340.0, isIncome: false },
  { id: 't7', folio: 'C-0087', title: 'Compra · Café Molido Mountain 340g (18 ud)', time: '26 Nov · 16:40', method: 'Compra', amount: 1710.0, isIncome: false },
  { id: 't8', folio: 'C-0086', title: 'Compra · Refresco Vidrio 355ml (48 ud)', time: '24 Nov · 11:20', method: 'Compra', amount: 720.0, isIncome: false },
  { id: 't9', folio: 'C-0085', title: 'Compra · Pan Blanco Grande 800g (20 ud)', time: '23 Nov · 08:15', method: 'Compra', amount: 640.0, isIncome: false },
];

const INITIAL_TX_IDS = new Set(INITIAL_TRANSACTIONS.map((t) => t.id));

interface FinanceNotebookRow {
  id: string;
  title: string;
  method: TxType;
  amount: number;
  isIncome: boolean;
  needsReview?: boolean;
}

const INITIAL_FINANCE_NOTEBOOK_ROWS: FinanceNotebookRow[] = [
  { id: 'fn1', title: 'Venta · 3 Refrescos y 2 Panes', method: 'Efectivo', amount: 158.0, isIncome: true },
  { id: 'fn2', title: 'Venta · Café Molido 340g', method: 'Transf. / Tarjeta', amount: 135.0, isIncome: true },
  { id: 'fn3', title: 'Compra · Huevo blanco (2 cajas)', method: 'Compra', amount: 420.0, isIncome: false },
  { id: 'fn4', title: 'Fiado · Carlos Mendoza', method: 'Fiado', amount: 95.0, isIncome: true, needsReview: true },
];

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
  actionSummary?: string;
}

const formatMXN = (val: number) =>
  `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const DASHBOARD_BASE: Record<
  DashboardPeriod,
  {
    label: string;
    salesTitle: string;
    cashBase: number;
    fiadoBase: number;
    fiadoCountBase: number;
    topProducts: { name: string; units: string; revAmount: number; pct: string }[];
    recommendation: string;
  }
> = {
  day: {
    label: 'Hoy',
    salesTitle: 'Ventas del día',
    cashBase: 3195.5,
    fiadoBase: 645.0,
    fiadoCountBase: 3,
    topProducts: [
      { name: 'Refresco Vidrio 355ml', units: '38 ud', revAmount: 836, pct: '92%' },
      { name: 'Leche Entera Orgánica 1L', units: '24 ud', revAmount: 684, pct: '68%' },
      { name: 'Pan Blanco Grande 800g', units: '15 ud', revAmount: 690, pct: '54%' },
      { name: 'Café Molido 340g', units: '6 ud', revAmount: 810, pct: '40%' },
    ],
    recommendation: `Carlos Mendoza tiene ${formatMXN(485)} pendientes hace 18 días.`,
  },
  week: {
    label: 'Esta semana',
    salesTitle: 'Ventas de la semana',
    cashBase: 20435.0,
    fiadoBase: 4245.0,
    fiadoCountBase: 14,
    topProducts: [
      { name: 'Refresco Vidrio 355ml', units: '214 ud', revAmount: 4708, pct: '94%' },
      { name: 'Leche Entera Orgánica 1L', units: '148 ud', revAmount: 4218, pct: '74%' },
      { name: 'Café Molido 340g', units: '42 ud', revAmount: 5670, pct: '62%' },
      { name: 'Pan Blanco Grande 800g', units: '96 ud', revAmount: 4416, pct: '50%' },
    ],
    recommendation: 'Las bebidas subieron 19% esta semana; refuerza pedido antes del viernes.',
  },
  month: {
    label: 'Este mes',
    salesTitle: 'Ventas del mes',
    cashBase: 84110.0,
    fiadoBase: 14310.0,
    fiadoCountBase: 41,
    topProducts: [
      { name: 'Café Molido 340g', units: '176 ud', revAmount: 23760, pct: '95%' },
      { name: 'Refresco Vidrio 355ml', units: '890 ud', revAmount: 19580, pct: '82%' },
      { name: 'Aceite Oliva Virgen 1L', units: '118 ud', revAmount: 17110, pct: '66%' },
      { name: 'Leche Entera Orgánica 1L', units: '540 ud', revAmount: 15390, pct: '56%' },
    ],
    recommendation: 'Despensa y café fueron tus categorías con más ventas este mes.',
  },
};

export function MobileScreenShowcase() {
  const { preference: themePreference, setPreference: setThemePreference } = useThemePreference();
  const [activeScreen, setActiveScreen] = useState<MobileScreenId>('dashboard');
  const [previousScreen, setPreviousScreen] = useState<MobileScreenId>('dashboard');
  const [platform, setPlatform] = useState<PlatformOS>('ios');
  const [showFigmaGrid, setShowFigmaGrid] = useState(false);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  // Dashboard period & stock alerts modal
  const [dashboardPeriod, setDashboardPeriod] = useState<DashboardPeriod>('week');
  const [showStockAlertsModal, setShowStockAlertsModal] = useState(false);
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>(INVENTORY_ITEMS);

  // Inventario quick edit bottom sheet & caducidad
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editProductStock, setEditProductStock] = useState<number>(0);
  const [editProductPrice, setEditProductPrice] = useState<string>('0');
  const [editProductExpiry, setEditProductExpiry] = useState<string>('');
  const [confirmDeleteProduct, setConfirmDeleteProduct] = useState(false);

  // Lista por surtir (compras a proveedores)
  const [restockList, setRestockList] = useState<RestockItem[]>([
    { id: 'rs-init-1', productId: 'i1', name: 'Leche Entera Orgánica 1L', sku: 'LCT-014', currentStock: 3, qtyToBuy: 12, unitCost: 20.5 },
    { id: 'rs-init-2', productId: 'i6', name: 'Arroz Bomba 1kg', sku: 'ARR-019', currentStock: 0, qtyToBuy: 15, unitCost: 35.0 },
  ]);
  const [restockBanner, setRestockBanner] = useState<string | null>(null);

  // Substates inside Agregar productos
  const [addMode, setAddMode] = useState<'camera' | 'notebook' | 'manual'>('notebook');
  const [cameraSaved, setCameraSaved] = useState(false);
  const [notebookRows, setNotebookRows] = useState<NotebookRow[]>(INITIAL_NOTEBOOK_ROWS);
  const [notebookImported, setNotebookImported] = useState(false);
  const [manualSaved, setManualSaved] = useState(false);
  const [manualName, setManualName] = useState('Azúcar Morena 1kg');
  const [manualPrice, setManualPrice] = useState('34.00');
  const [manualQty, setManualQty] = useState('12');
  const [manualExpiry, setManualExpiry] = useState('');

  const [invFilter, setInvFilter] = useState<'all' | 'low' | 'empty' | 'restock'>('all');
  const [invSearch, setInvSearch] = useState('');

  // Cobro rápido en mostrador (POS con calculadora de cambio)
  const [showQuickPosModal, setShowQuickPosModal] = useState(false);
  const [posSearch, setPosSearch] = useState('');
  const [posCart, setPosCart] = useState<QuickCartLine[]>([]);
  const [posBulkLabel, setPosBulkLabel] = useState('');
  const [posBulkAmount, setPosBulkAmount] = useState('');
  const [posPaymentMethod, setPosPaymentMethod] = useState<'Efectivo' | 'Transf. / Tarjeta' | 'Fiado'>('Efectivo');
  const [posCashReceived, setPosCashReceived] = useState('');
  const [posFiadoPersonId, setPosFiadoPersonId] = useState('f1');
  const [posSuccessMsg, setPosSuccessMsg] = useState<string | null>(null);

  // Corte de caja del día en Finanzas
  const [showCashCutModal, setShowCashCutModal] = useState(false);
  const [cashCutOpeningFund, setCashCutOpeningFund] = useState('500');
  const [cashCutCounted, setCashCutCounted] = useState('');
  const [lastCashCut, setLastCashCut] = useState<CashCutRecord | null>(null);

  const [fiados, setFiados] = useState<FiadoPerson[]>(INITIAL_FIADOS);
  const [showAddPersonModal, setShowAddPersonModal] = useState(false);
  const [newPersonName, setNewPersonName] = useState('');
  const [newPersonNote, setNewPersonNote] = useState('');
  const [newPersonLimit, setNewPersonLimit] = useState('500');
  const [fiadoActionModal, setFiadoActionModal] = useState<{
    personId: string;
    mode: 'charge' | 'payment';
  } | null>(null);
  const [fiadoActionAmount, setFiadoActionAmount] = useState('');
  const [fiadoActionNote, setFiadoActionNote] = useState('');
  const [reminderPersonId, setReminderPersonId] = useState<string | null>(null);
  const [reminderCopied, setReminderCopied] = useState(false);

  const [settingAutoOcr, setSettingAutoOcr] = useState(true);
  const [settingSoundScan, setSettingSoundScan] = useState(true);
  const [settingLowStockAlert, setSettingLowStockAlert] = useState(true);

  // Calendar state
  const [calendarMonthIndex, setCalendarMonthIndex] = useState<number>(10); // 10 = Noviembre 2026
  const [selectedDay, setSelectedDay] = useState<number>(30);
  const [calendarFilter, setCalendarFilter] = useState<'all' | CalendarEventType>('all');
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(INITIAL_CALENDAR_EVENTS);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventType, setNewEventType] = useState<CalendarEventType>('cita');
  const [newEventTime, setNewEventTime] = useState('11:00');
  const [confirmDeleteEventId, setConfirmDeleteEventId] = useState<string | null>(null);

  // CoDi QR & Finanzas state
  const [hasCodiQr, setHasCodiQr] = useState(true);
  const [confirmRemoveCodi, setConfirmRemoveCodi] = useState(false);
  const [codiStoreLabel, setCodiStoreLabel] = useState('Abarrotes La Esquina');
  const [codiAccountRef, setCodiAccountRef] = useState('55 4821 9012 · BBVA CoDi');
  const [codiImageUrl, setCodiImageUrl] = useState<string | null>(null);
  const [codiChargeAmount, setCodiChargeAmount] = useState('');
  const [codiPaidMsg, setCodiPaidMsg] = useState<string | null>(null);
  const [showCodiFormModal, setShowCodiFormModal] = useState(false);
  const [draftCodiLabel, setDraftCodiLabel] = useState('Abarrotes La Esquina');
  const [draftCodiAccount, setDraftCodiAccount] = useState('55 4821 9012 · BBVA CoDi');

  const [salesFinanceTab, setSalesFinanceTab] = useState<'summary' | 'transactions' | 'fiados'>('summary');
  const [txFilter, setTxFilter] = useState<'all' | 'sales' | 'purchases'>('all');
  const [transactions, setTransactions] = useState<TransactionItem[]>(INITIAL_TRANSACTIONS);

  // Registro manual o por foto de libreta en Finanzas
  const [showFinanceRegisterModal, setShowFinanceRegisterModal] = useState(false);
  const [financeRegMode, setFinanceRegMode] = useState<'manual' | 'notebook'>('manual');
  const [manualTxKind, setManualTxKind] = useState<'sale' | 'purchase'>('sale');
  const [manualTxMethod, setManualTxMethod] = useState<'Efectivo' | 'Transf. / Tarjeta' | 'Fiado'>('Efectivo');
  const [manualTxTitle, setManualTxTitle] = useState('');
  const [manualTxAmount, setManualTxAmount] = useState('');
  const [financeNotebookPhotoUrl, setFinanceNotebookPhotoUrl] = useState<string | null>(null);
  const [financeNotebookRows, setFinanceNotebookRows] = useState<FinanceNotebookRow[]>(INITIAL_FINANCE_NOTEBOOK_ROWS);

  // Mascot & AI Chat state
  const [selectedMascotId, setSelectedMascotId] = useState<MascotId>('dog');
  const [showMascotChat, setShowMascotChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'm-init',
      role: 'assistant',
      text: '¡Hola! Soy Firulais, tu mascota asistente. Pídeme anotar fiados, sumar o restar inventario, o agendar citas y recordatorios.',
    },
  ]);

  const currentMascot = MASCOT_OPTIONS.find((m) => m.id === selectedMascotId) ?? MASCOT_OPTIONS[0];

  const navigateToScreen = (nextScreen: MobileScreenId) => {
    if (nextScreen !== activeScreen) {
      setPreviousScreen(activeScreen);
      setActiveScreen(nextScreen);
    }
  };

  const filteredInventory = inventoryList.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(invSearch.toLowerCase()) || item.sku.toLowerCase().includes(invSearch.toLowerCase());
    const matchesFilter =
      invFilter === 'all'
        ? true
        : invFilter === 'low'
        ? item.stock > 0 && item.stock <= 4
        : invFilter === 'empty'
        ? item.stock === 0
        : false;
    return matchesSearch && matchesFilter;
  });

  const lowOnlyItems = inventoryList.filter((item) => item.stock > 0 && item.stock <= 4);
  const outOfStockItems = inventoryList.filter((item) => item.stock === 0);
  const lowOrEmptyItems = inventoryList.filter((item) => item.stock <= 4);
  const expiringSoonItems = inventoryList.filter((item) => {
    const info = getExpiryInfo(item.expiresAt);
    return Boolean(info?.soon);
  });

  // Totales conectados en tiempo real entre Inicio, Finanzas, QR, Fiados y Movimientos
  const newTransactions = transactions.filter((tx) => !INITIAL_TX_IDS.has(tx.id));
  const liveCashSales = newTransactions
    .filter((tx) => tx.isIncome && tx.method === 'Efectivo' && !tx.isAbono)
    .reduce((acc, tx) => acc + tx.amount, 0);
  const liveTransferSales = newTransactions
    .filter((tx) => tx.isIncome && tx.method === 'Transf. / Tarjeta')
    .reduce((acc, tx) => acc + tx.amount, 0);
  const liveAbonos = newTransactions
    .filter((tx) => tx.isIncome && Boolean(tx.isAbono))
    .reduce((acc, tx) => acc + tx.amount, 0);
  const liveFiadoSales = newTransactions
    .filter((tx) => tx.isIncome && tx.method === 'Fiado')
    .reduce((acc, tx) => acc + tx.amount, 0);
  const livePurchasesTotal = newTransactions
    .filter((tx) => !tx.isIncome && tx.method === 'Compra')
    .reduce((acc, tx) => acc + tx.amount, 0);
  const liveSalesCount = newTransactions.filter((tx) => tx.isIncome && !tx.isAbono).length;
  const liveFiadoCount = newTransactions.filter((tx) => tx.isIncome && tx.method === 'Fiado').length;

  const basePeriod = DASHBOARD_BASE[dashboardPeriod];
  const liveContadoDelta = liveCashSales + liveTransferSales + liveAbonos;
  const liveSalesDelta = liveCashSales + liveTransferSales + liveFiadoSales;
  const periodCashTotal = basePeriod.cashBase + liveContadoDelta;
  const periodFiadoTotal = Math.max(0, basePeriod.fiadoBase + liveFiadoSales - liveAbonos);
  const periodSalesTotal = basePeriod.cashBase + basePeriod.fiadoBase + liveSalesDelta;
  const periodFiadoCount = basePeriod.fiadoCountBase + liveFiadoCount;
  const periodBreakdownSum = Math.max(1, periodCashTotal + periodFiadoTotal);
  const periodCashPct = Math.round((periodCashTotal / periodBreakdownSum) * 100);

  // Totales conectados en Finanzas > Resumen (base semanal + movimientos en vivo)
  const financeCashTotal = 13820 + liveCashSales + liveAbonos;
  const financeTransferTotal = 6615 + liveTransferSales;
  const financeFiadoTotal = Math.max(0, 4245 + liveFiadoSales - liveAbonos);
  const financeTotalSales = 24680 + liveSalesDelta;
  const financeCollectedTotal = financeCashTotal + financeTransferTotal;
  const financeTotalPurchases = 6090 + livePurchasesTotal;
  const financeSalesCount = 178 + liveSalesCount;
  const financeBreakdownSum = Math.max(1, financeCashTotal + financeTransferTotal + financeFiadoTotal);
  const financeCashPct = Math.round((financeCashTotal / financeBreakdownSum) * 100);
  const financeTransferPct = Math.round((financeTransferTotal / financeBreakdownSum) * 100);
  const financeFiadoPct = Math.max(0, 100 - financeCashPct - financeTransferPct);

  const totalFiadoBalance = fiados.reduce((acc, p) => acc + p.balance, 0);

  const syncFiadoFromSaleTitle = (title: string, amount: number) => {
    const cleanTitle = title.trim();
    const afterDot = cleanTitle.includes('·') ? cleanTitle.split('·').slice(1).join('·').trim() : cleanTitle;
    const targetName = afterDot || 'Cliente mostrador';
    setFiados((prev) => {
      const existing = prev.find(
        (p) =>
          p.name.toLowerCase().includes(targetName.toLowerCase()) ||
          targetName.toLowerCase().includes(p.name.toLowerCase())
      );
      if (existing) {
        return prev.map((p) =>
          p.id === existing.id ? { ...p, balance: p.balance + amount, days: 0 } : p
        );
      }
      return [
        {
          id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: targetName,
          note: 'Registrado desde Finanzas',
          balance: amount,
          days: 0,
        },
        ...prev,
      ];
    });
  };

  const upsertInventoryItems = (
    itemsToSave: { name: string; qty: number; price: number; category?: string; expiresAt?: string }[]
  ) => {
    setInventoryList((prev) => {
      const next = [...prev];
      itemsToSave.forEach((entry, idx) => {
        const cleanName = entry.name.trim();
        if (!cleanName) return;
        const safeQty = Math.max(0, Number.isFinite(entry.qty) ? entry.qty : 0);
        const safePrice = Math.max(0, Number.isFinite(entry.price) ? entry.price : 0);
        const existingIdx = next.findIndex(
          (item) => item.name.toLowerCase() === cleanName.toLowerCase()
        );
        if (existingIdx >= 0) {
          const current = next[existingIdx];
          const updatedStock = current.stock + safeQty;
          next[existingIdx] = {
            ...current,
            stock: updatedStock,
            price: safePrice > 0 ? safePrice : current.price,
            low: updatedStock <= 4,
            expiresAt: entry.expiresAt || current.expiresAt,
          };
        } else {
          next.unshift({
            id: `i-${Date.now()}-${idx}`,
            sku: `PRD-${String(100 + next.length + idx).slice(-3)}`,
            name: cleanName,
            category: entry.category || 'General',
            stock: safeQty,
            price: safePrice,
            low: safeQty <= 4,
            expiresAt: entry.expiresAt || undefined,
          });
        }
      });
      return next;
    });
  };

  const handleSaveCameraProduct = () => {
    upsertInventoryItems([
      {
        name: 'Aceite Olio Dei Fiori 750ml',
        qty: 6,
        price: 129.9,
        category: 'Despensa',
      },
    ]);
    setCameraSaved(true);
  };

  const handleImportNotebookProducts = () => {
    upsertInventoryItems(
      notebookRows.map((r) => ({
        name: r.name,
        qty: r.qty,
        price: r.price,
        category: 'Libreta',
      }))
    );
    setNotebookImported(true);
  };

  const handleSaveManualProduct = () => {
    const cleanName = manualName.trim();
    const parsedPrice = parseFloat(manualPrice);
    const parsedQty = parseInt(manualQty, 10);
    if (!cleanName || Number.isNaN(parsedPrice) || parsedPrice < 0 || Number.isNaN(parsedQty) || parsedQty < 0) {
      return;
    }
    upsertInventoryItems([
      {
        name: cleanName,
        qty: parsedQty,
        price: parsedPrice,
        category: 'General',
        expiresAt: manualExpiry || undefined,
      },
    ]);
    setManualSaved(true);
  };

  const handleOpenProductEditor = (item: InventoryItem) => {
    setEditingProductId(item.id);
    setEditProductStock(item.stock);
    setEditProductPrice(item.price.toFixed(2));
    setEditProductExpiry(item.expiresAt || '');
    setConfirmDeleteProduct(false);
  };

  const handleSaveProductEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProductId) return;
    const parsedPrice = parseFloat(editProductPrice);
    const safeStock = Math.max(0, editProductStock);
    setInventoryList((prev) =>
      prev.map((item) =>
        item.id === editingProductId
          ? {
              ...item,
              stock: safeStock,
              price: !Number.isNaN(parsedPrice) && parsedPrice >= 0 ? parsedPrice : item.price,
              low: safeStock <= 4,
              expiresAt: editProductExpiry || undefined,
            }
          : item
      )
    );
    setEditingProductId(null);
  };

  const handleDeleteInventoryProduct = () => {
    if (!editingProductId) return;
    setInventoryList((prev) => prev.filter((item) => item.id !== editingProductId));
    setEditingProductId(null);
  };

  // Lista por surtir handlers
  const handleAddToRestockList = (item: InventoryItem, suggestedQty = 12) => {
    setRestockList((prev) => {
      if (prev.some((r) => r.productId === item.id)) return prev;
      return [
        {
          id: `rs-${Date.now()}-${item.id}`,
          productId: item.id,
          name: item.name,
          sku: item.sku,
          currentStock: item.stock,
          qtyToBuy: suggestedQty,
          unitCost: Number((item.price * 0.72).toFixed(2)),
        },
        ...prev,
      ];
    });
    setRestockBanner(`${item.name} añadido a Lista por surtir`);
  };

  const handleCompleteRestockItem = (restockId: string) => {
    const entry = restockList.find((r) => r.id === restockId);
    if (!entry || entry.qtyToBuy <= 0) return;

    setInventoryList((prev) =>
      prev.map((item) => {
        if (item.id !== entry.productId) return item;
        const nextStock = item.stock + entry.qtyToBuy;
        return { ...item, stock: nextStock, low: nextStock <= 4 };
      })
    );

    const totalCost = Number((entry.qtyToBuy * entry.unitCost).toFixed(2));
    setTransactions((prev) => [
      {
        id: `t-${Date.now()}`,
        folio: `C-${90 + prev.length}`,
        title: `Compra · ${entry.name} (${entry.qtyToBuy} ud)`,
        time: 'Hoy · Surtido',
        method: 'Compra',
        amount: totalCost,
        isIncome: false,
      },
      ...prev,
    ]);

    setRestockList((prev) => prev.filter((r) => r.id !== restockId));
    setRestockBanner(`+${entry.qtyToBuy} ud de ${entry.name} sumadas al inventario y Movimientos`);
  };

  // Cobro rápido (POS mostrador)
  const posCartTotal = posCart.reduce((acc, line) => acc + line.price * line.qty, 0);
  const posReceivedNum = parseFloat(posCashReceived);
  const posChangeAmount =
    posPaymentMethod === 'Efectivo' && !Number.isNaN(posReceivedNum) && posCartTotal > 0
      ? posReceivedNum - posCartTotal
      : null;

  const handleAddProductToPosCart = (item: InventoryItem) => {
    if (item.stock <= 0) return;
    setPosSuccessMsg(null);
    setPosCart((prev) => {
      const existing = prev.find((l) => l.productId === item.id);
      if (existing) {
        if (existing.qty >= item.stock) return prev;
        return prev.map((l) => (l.productId === item.id ? { ...l, qty: l.qty + 1 } : l));
      }
      return [
        ...prev,
        { id: `cart-${item.id}`, productId: item.id, name: item.name, price: item.price, qty: 1 },
      ];
    });
  };

  const handleAddBulkToPosCart = (amountOverride?: number) => {
    const amt = amountOverride ?? parseFloat(posBulkAmount);
    if (Number.isNaN(amt) || amt <= 0) return;
    setPosSuccessMsg(null);
    const label = posBulkLabel.trim() || `Venta a granel (${formatMXN(amt)})`;
    setPosCart((prev) => [
      ...prev,
      { id: `bulk-${Date.now()}`, name: label, price: amt, qty: 1 },
    ]);
    setPosBulkLabel('');
    setPosBulkAmount('');
  };

  const handleCompletePosSale = () => {
    if (posCart.length === 0 || posCartTotal <= 0) return;

    // Descontar unidades vendidas del inventario
    setInventoryList((prev) =>
      prev.map((inv) => {
        const soldQty = posCart
          .filter((l) => l.productId === inv.id)
          .reduce((sum, l) => sum + l.qty, 0);
        if (soldQty === 0) return inv;
        const nextStock = Math.max(0, inv.stock - soldQty);
        return { ...inv, stock: nextStock, low: nextStock <= 4 };
      })
    );

    const totalItems = posCart.reduce((s, l) => s + l.qty, 0);
    const summaryLabel =
      posCart.length === 1
        ? `${posCart[0].name}${posCart[0].qty > 1 ? ` ×${posCart[0].qty}` : ''}`
        : `Venta mostrador · ${totalItems} artículos`;

    let txTitle = summaryLabel;
    if (posPaymentMethod === 'Fiado') {
      const targetPerson = fiados.find((p) => p.id === posFiadoPersonId) ?? fiados[0];
      if (targetPerson) {
        txTitle = `Fiado · ${targetPerson.name} (${summaryLabel})`;
        setFiados((prev) =>
          prev.map((p) =>
            p.id === targetPerson.id
              ? { ...p, balance: p.balance + posCartTotal, days: p.balance === 0 ? 1 : p.days }
              : p
          )
        );
      }
    }

    setTransactions((prev) => [
      {
        id: `t-${Date.now()}`,
        folio: `V-${1055 + prev.length}`,
        title: txTitle,
        time: 'Hoy · Mostrador',
        method: posPaymentMethod,
        amount: Number(posCartTotal.toFixed(2)),
        isIncome: true,
      },
      ...prev,
    ]);

    const changeNote =
      posPaymentMethod === 'Efectivo' && posChangeAmount !== null && posChangeAmount > 0
        ? ` · Cambio: ${formatMXN(posChangeAmount)}`
        : '';
    setPosSuccessMsg(`Venta registrada · ${formatMXN(posCartTotal)}${changeNote}`);
    setPosCart([]);
    setPosCashReceived('');
  };

  // Corte de caja del día
  const cashCutOpeningNum = Math.max(0, parseFloat(cashCutOpeningFund || '0') || 0);
  const cashCutSalesToday = 2140 + liveCashSales;
  const cashCutAbonosToday = 150 + liveAbonos;
  const cashCutExpectedTotal = cashCutOpeningNum + cashCutSalesToday + cashCutAbonosToday;
  const cashCutCountedNum = parseFloat(cashCutCounted);
  const cashCutHasCount = !Number.isNaN(cashCutCountedNum) && cashCutCounted.trim() !== '';
  const cashCutDiff = cashCutHasCount ? cashCutCountedNum - cashCutExpectedTotal : 0;

  const handleSaveCashCut = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashCutHasCount) return;
    setLastCashCut({
      id: `cut-${Date.now()}`,
      expected: cashCutExpectedTotal,
      counted: cashCutCountedNum,
      diff: cashCutDiff,
      time: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
    });
    setShowCashCutModal(false);
    setCashCutCounted('');
  };

  // Copiar recordatorio de fiado
  const handleCopyReminderText = async (text: string) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // Silencio si el iframe restringe clipboard API; mantenemos feedback visual
    }
    setReminderCopied(true);
  };

  const handleOpenSettingsFromBubble = () => {
    if (activeScreen === 'settings') {
      setActiveScreen(previousScreen);
    } else {
      setPreviousScreen(activeScreen);
      setActiveScreen('settings');
    }
  };

  const handleRestockItem = (id: string) => {
    const target = inventoryList.find((item) => item.id === id);
    setInventoryList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, stock: item.stock + 10, low: false } : item
      )
    );
    if (target) {
      const estCost = Number((target.price * 0.72 * 10).toFixed(2));
      setTransactions((prev) => [
        {
          id: `t-${Date.now()}`,
          folio: `C-${90 + prev.length}`,
          title: `Compra · ${target.name} (10 ud)`,
          time: 'Hoy · Ahora',
          method: 'Compra',
          amount: estCost,
          isIncome: false,
        },
        ...prev,
      ]);
    }
  };

  const handleAddCalendarEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    setCalendarEvents((prev) => [
      {
        id: `ev-${Date.now()}`,
        month: calendarMonthIndex,
        day: selectedDay,
        title: newEventTitle.trim(),
        type: newEventType,
        time: newEventTime.trim() || 'Todo el día',
      },
      ...prev,
    ]);
    setNewEventTitle('');
    setShowAddEventModal(false);
  };

  const handleDeleteCalendarEvent = (id: string) => {
    setCalendarEvents((prev) => prev.filter((ev) => ev.id !== id));
  };

  const handleChangeCalendarMonth = (delta: -1 | 1) => {
    const nextMonth = Math.min(11, Math.max(0, calendarMonthIndex + delta));
    const maxDays = new Date(2026, nextMonth + 1, 0).getDate();
    setCalendarMonthIndex(nextMonth);
    setSelectedDay((prev) => Math.min(prev, maxDays));
  };

  const handleAddPerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPersonName.trim()) return;
    setFiados((prev) => [
      {
        id: `f-${Date.now()}`,
        name: newPersonName.trim(),
        note: newPersonNote.trim() || `Límite sugerido $${newPersonLimit}`,
        balance: 0,
        days: 0,
      },
      ...prev,
    ]);
    setNewPersonName('');
    setNewPersonNote('');
    setShowAddPersonModal(false);
  };

  const handleOpenFiadoAction = (person: FiadoPerson, mode: 'charge' | 'payment') => {
    setFiadoActionModal({ personId: person.id, mode });
    setFiadoActionAmount(mode === 'payment' && person.balance > 0 ? Math.min(100, person.balance).toFixed(2) : '');
    setFiadoActionNote('');
  };

  const handleFiadoActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fiadoActionModal) return;
    const person = fiados.find((p) => p.id === fiadoActionModal.personId);
    const parsedAmount = parseFloat(fiadoActionAmount);
    if (!person || Number.isNaN(parsedAmount) || parsedAmount <= 0) return;

    if (fiadoActionModal.mode === 'payment') {
      const appliedPayment = Math.min(person.balance > 0 ? person.balance : parsedAmount, parsedAmount);
      setFiados((prev) =>
        prev.map((p) => {
          if (p.id !== person.id) return p;
          const nextBal = Math.max(0, p.balance - appliedPayment);
          return {
            ...p,
            balance: nextBal,
            days: nextBal === 0 ? 0 : p.days,
          };
        })
      );
      setTransactions((prev) => [
        {
          id: `t-${Date.now()}`,
          folio: `A-${313 + prev.length}`,
          title: `Abono · ${person.name}${fiadoActionNote.trim() ? ` (${fiadoActionNote.trim()})` : ''}`,
          time: 'Hoy · Ahora',
          method: 'Efectivo',
          amount: appliedPayment,
          isIncome: true,
          isAbono: true,
        },
        ...prev,
      ]);
    } else {
      setFiados((prev) =>
        prev.map((p) =>
          p.id === person.id ? { ...p, balance: p.balance + parsedAmount, days: p.balance === 0 ? 1 : p.days } : p
        )
      );
      setTransactions((prev) => [
        {
          id: `t-${Date.now()}`,
          folio: `F-${313 + prev.length}`,
          title: `Fiado · ${person.name}${fiadoActionNote.trim() ? ` (${fiadoActionNote.trim()})` : ''}`,
          time: 'Hoy · Ahora',
          method: 'Fiado',
          amount: parsedAmount,
          isIncome: true,
        },
        ...prev,
      ]);
    }

    setFiadoActionModal(null);
    setFiadoActionAmount('');
    setFiadoActionNote('');
  };

  const handleCodiImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCodiImageUrl(reader.result);
        setHasCodiQr(true);
        setShowCodiFormModal(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCodiConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setCodiStoreLabel(draftCodiLabel.trim() || 'Abarrotes La Esquina');
    setCodiAccountRef(draftCodiAccount.trim() || 'CoDi registrado');
    setHasCodiQr(true);
    setShowCodiFormModal(false);
  };

  const handleRegisterCodiPayment = () => {
    const parsed = parseFloat(codiChargeAmount);
    const amount = !Number.isNaN(parsed) && parsed > 0 ? parsed : 120;
    const newTx: TransactionItem = {
      id: `t-${Date.now()}`,
      folio: `V-${1049 + transactions.length}`,
      title: 'Cobro con QR CoDi',
      time: 'Hoy · Ahora',
      method: 'Transf. / Tarjeta',
      amount,
      isIncome: true,
    };
    setTransactions((prev) => [newTx, ...prev]);
    setCodiPaidMsg(`Cobro CoDi de ${formatMXN(amount)} sumado a Inicio y Finanzas`);
    setCodiChargeAmount('');
  };

  const handleAddManualTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(manualTxAmount);
    if (!manualTxTitle.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) return;
    const isSale = manualTxKind === 'sale';
    const method: TxType = isSale ? manualTxMethod : 'Compra';
    const cleanTitle = manualTxTitle.trim();
    const newTx: TransactionItem = {
      id: `t-${Date.now()}`,
      folio: `${isSale ? 'V' : 'C'}-${1050 + transactions.length}`,
      title: cleanTitle,
      time: 'Hoy · Ahora',
      method,
      amount: parsedAmount,
      isIncome: isSale,
    };
    setTransactions((prev) => [newTx, ...prev]);
    if (isSale && method === 'Fiado') {
      syncFiadoFromSaleTitle(cleanTitle, parsedAmount);
    }
    setManualTxTitle('');
    setManualTxAmount('');
    setShowFinanceRegisterModal(false);
    setSalesFinanceTab('transactions');
    setTxFilter('all');
  };

  const handleFinanceNotebookPhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFinanceNotebookPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImportFinanceNotebook = () => {
    const validRows = financeNotebookRows.filter((row) => row.title.trim() && row.amount > 0);
    if (validRows.length === 0) return;
    const imported: TransactionItem[] = validRows.map((row, idx) => ({
      id: `t-nb-${Date.now()}-${idx}`,
      folio: `${row.isIncome ? 'V' : 'C'}-${1050 + transactions.length + idx}`,
      title: row.title.trim(),
      time: 'Hoy · Libreta',
      method: row.method,
      amount: Number(row.amount),
      isIncome: row.isIncome,
    }));
    setTransactions((prev) => [...imported, ...prev]);
    validRows.forEach((row) => {
      if (row.isIncome && row.method === 'Fiado') {
        syncFiadoFromSaleTitle(row.title, Number(row.amount));
      }
    });
    setShowFinanceRegisterModal(false);
    setSalesFinanceTab('transactions');
    setTxFilter('all');
  };

  const handleSendMascotChat = async (customText?: string) => {
    const textToSend = (customText ?? chatInput).trim();
    if (!textToSend || chatLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: textToSend,
    };
    setChatMessages((prev) => [...prev, userMsg]);
    if (!customText) setChatInput('');
    setChatLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          mascotName: currentMascot.defaultName,
          mascotAnimal: currentMascot.animal,
          context: {
            inventory: inventoryList.map((i) => ({ name: i.name, stock: i.stock, price: i.price })),
            fiados: fiados.map((f) => ({ name: f.name, balance: f.balance })),
            calendarEvents: calendarEvents.map((c) => ({ day: c.day, title: c.title, type: c.type })),
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'No se pudo contactar al asistente.');
      }

      let actionSummary: string | undefined;

      if (data.actionType === 'add_fiado' && data.personName && typeof data.amount === 'number') {
        const personName = String(data.personName).trim();
        const amt = Number(data.amount);
        setFiados((prev) => {
          const existing = prev.find((p) =>
            p.name.toLowerCase().includes(personName.toLowerCase()) ||
            personName.toLowerCase().includes(p.name.toLowerCase())
          );
          if (existing) {
            return prev.map((p) =>
              p.id === existing.id ? { ...p, balance: p.balance + amt, days: 0 } : p
            );
          }
          return [
            {
              id: `f-${Date.now()}`,
              name: personName,
              note: 'Agregado por asistente IA',
              balance: amt,
              days: 0,
            },
            ...prev,
          ];
        });
        setTransactions((prev) => [
          {
            id: `t-${Date.now()}`,
            folio: `F-${313 + prev.length}`,
            title: `Fiado · ${personName}`,
            time: 'Ahora',
            method: 'Fiado',
            amount: amt,
            isIncome: true,
          },
          ...prev,
        ]);
        actionSummary = `Fiados · +${formatMXN(amt)} a ${personName}`;
      } else if (data.actionType === 'reduce_fiado' && data.personName && typeof data.amount === 'number') {
        const personName = String(data.personName).trim();
        const amt = Number(data.amount);
        setFiados((prev) =>
          prev.map((p) =>
            p.name.toLowerCase().includes(personName.toLowerCase())
              ? { ...p, balance: Math.max(0, p.balance - amt) }
              : p
          )
        );
        setTransactions((prev) => [
          {
            id: `t-${Date.now()}`,
            folio: `A-${313 + prev.length}`,
            title: `Abono fiado · ${personName}`,
            time: 'Hoy · Ahora',
            method: 'Efectivo',
            amount: amt,
            isIncome: true,
            isAbono: true,
          },
          ...prev,
        ]);
        actionSummary = `Abono · -${formatMXN(amt)} a ${personName}`;
      } else if (data.actionType === 'add_stock' && data.productName) {
        const prodName = String(data.productName).trim();
        const qty = Number(data.quantity || 1);
        const unitPrice = Number(data.price || 25);
        setInventoryList((prev) => {
          const existing = prev.find((i) =>
            i.name.toLowerCase().includes(prodName.toLowerCase()) ||
            prodName.toLowerCase().includes(i.name.toLowerCase().split(' ')[0])
          );
          if (existing) {
            return prev.map((i) =>
              i.id === existing.id
                ? { ...i, stock: i.stock + qty, low: i.stock + qty <= 4 }
                : i
            );
          }
          return [
            {
              id: `i-${Date.now()}`,
              sku: `IA-${100 + prev.length}`,
              name: prodName,
              category: 'General',
              stock: qty,
              price: unitPrice,
              low: qty <= 4,
            },
            ...prev,
          ];
        });
        actionSummary = `Inventario · +${qty} ud (${prodName})`;
      } else if (data.actionType === 'remove_stock' && data.productName) {
        const prodName = String(data.productName).trim();
        const qty = Number(data.quantity || 1);
        setInventoryList((prev) =>
          prev.map((i) =>
            i.name.toLowerCase().includes(prodName.toLowerCase()) ||
            prodName.toLowerCase().includes(i.name.toLowerCase().split(' ')[0])
              ? { ...i, stock: Math.max(0, i.stock - qty), low: Math.max(0, i.stock - qty) <= 4 }
              : i
          )
        );
        actionSummary = `Inventario · -${qty} ud (${prodName})`;
      } else if (data.actionType === 'add_calendar' && data.eventTitle) {
        const maxDaysInCurrentMonth = new Date(2026, calendarMonthIndex + 1, 0).getDate();
        const evDay = Math.min(maxDaysInCurrentMonth, Math.max(1, Number(data.eventDay || selectedDay)));
        const evType: CalendarEventType =
          data.eventType === 'recordatorio' ||
          data.eventType === 'festivo' ||
          data.eventType === 'feriado'
            ? data.eventType
            : 'cita';
        setCalendarEvents((prev) => [
          {
            id: `ev-${Date.now()}`,
            month: calendarMonthIndex,
            day: evDay,
            title: String(data.eventTitle),
            type: evType,
            time: data.eventTime ? String(data.eventTime) : 'Todo el día',
          },
          ...prev,
        ]);
        actionSummary = `Calendario · ${evDay} ${MONTH_SHORT[calendarMonthIndex]} (${data.eventTitle})`;
      } else if (data.actionType === 'remove_calendar' && data.eventTitle) {
        const titleQuery = String(data.eventTitle).toLowerCase();
        setCalendarEvents((prev) =>
          prev.filter((ev) => !ev.title.toLowerCase().includes(titleQuery))
        );
        actionSummary = `Calendario · Evento eliminado`;
      }

      setChatMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: String(data.reply || 'Listo, cambio aplicado.'),
          actionSummary,
        },
      ]);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Error al conectar con el asistente IA.';
      setChatMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          text: errMsg,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-5">
      {/* Controles compactos del Mock */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="inline-flex items-center p-1 bg-surface border border-border rounded-[var(--radius-button)] shadow-[var(--shadow-e1)]">
          <button
            type="button"
            onClick={() => setPlatform('ios')}
            className={`min-h-[44px] px-4 py-1.5 ds-caption rounded-[var(--radius-input)] transition-colors whitespace-nowrap shrink-0 ${
              platform === 'ios'
                ? 'bg-brand text-on-brand'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            iOS
          </button>
          <button
            type="button"
            onClick={() => setPlatform('android')}
            className={`min-h-[44px] px-4 py-1.5 ds-caption rounded-[var(--radius-input)] transition-colors whitespace-nowrap shrink-0 ${
              platform === 'android'
                ? 'bg-brand text-on-brand'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Android
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowFigmaGrid((v) => !v)}
          className={`inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 ds-caption rounded-[var(--radius-button)] border transition-colors whitespace-nowrap shrink-0 ${
            showFigmaGrid
              ? 'bg-brand text-on-brand border-brand'
              : 'bg-surface text-brand border-border hover:bg-brand-soft'
          }`}
        >
          <Grid className="w-4 h-4" />
          Retícula
        </button>
      </div>

      {/* Dispositivo Móvil */}
      <div className="flex justify-center">
          <div
            className={`relative bg-[var(--color-bezel)] ring-1 ring-border p-3 shadow-[var(--shadow-elevated)] transition-all duration-200 ${
              platform === 'ios'
                ? 'w-[376px] rounded-[46px]'
                : 'w-[364px] rounded-[34px]'
            }`}
          >
            {/* Pantalla interna */}
            <div
              onFocusCapture={(e) => {
                const target = e.target as HTMLElement;
                const tag = target.tagName;
                if (
                  tag === 'TEXTAREA' ||
                  tag === 'SELECT' ||
                  (tag === 'INPUT' &&
                    !['file', 'checkbox', 'radio', 'button', 'submit'].includes(
                      (target as HTMLInputElement).type
                    ))
                ) {
                  setIsKeyboardOpen(true);
                }
              }}
              onBlurCapture={() => {
                window.setTimeout(() => {
                  const active = document.activeElement as HTMLElement | null;
                  const tag = active?.tagName;
                  const stillEditing =
                    tag === 'TEXTAREA' ||
                    tag === 'SELECT' ||
                    (tag === 'INPUT' &&
                      !['file', 'checkbox', 'radio', 'button', 'submit'].includes(
                        (active as HTMLInputElement).type
                      ));
                  setIsKeyboardOpen(Boolean(stillEditing));
                }, 0);
              }}
              className={`relative bg-bg text-text-primary overflow-hidden flex flex-col ${
                platform === 'ios' ? 'h-[748px] rounded-[36px]' : 'h-[732px] rounded-[24px]'
              }`}
            >
              {/* Overlay opcional de Retícula 4 Columnas */}
              {showFigmaGrid && (
                <div className="pointer-events-none absolute inset-0 z-50 px-4 grid grid-cols-4 gap-3">
                  {[0, 1, 2, 3].map((col) => (
                    <div key={col} className="bg-danger-soft/50 border-x border-danger/20 h-full" />
                  ))}
                  <div className="absolute top-0 left-0 right-0 h-[44px] bg-info-soft border-b border-info/30 flex items-end justify-center pb-0.5">
                    <span className="ds-mono-caption text-info bg-surface px-1.5 rounded">
                      Safe Area Top
                    </span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 h-[72px] bg-success-soft border-t border-success/30 flex items-start justify-center pt-0.5">
                    <span className="ds-mono-caption text-success bg-surface px-1.5 rounded">
                      Zona pulgar · Bottom Nav
                    </span>
                  </div>
                </div>
              )}

              {/* Status Bar Nativa iOS vs Android */}
              {platform === 'ios' ? (
                <div className="shrink-0 h-11 px-6 flex items-center justify-between ds-mono-caption text-text-primary bg-transparent relative z-20">
                  <span className="tabular-nums">9:41</span>
                  <div className="w-[96px] h-[24px] bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-2" />
                  <div className="flex items-center gap-1.5">
                    <span>5G</span>
                    <span>92%</span>
                  </div>
                </div>
              ) : (
                <div className="shrink-0 h-8 px-5 flex items-center justify-between ds-mono-caption text-text-primary bg-transparent relative z-20">
                  <span className="tabular-nums">16:50</span>
                  <div className="w-3.5 h-3.5 rounded-full bg-black absolute left-1/2 -translate-x-1/2 top-2" />
                  <div className="flex items-center gap-1.5">
                    <span>LTE</span>
                    <span>88%</span>
                  </div>
                </div>
              )}

              {/* CABECERA SUPERIOR UNIFICADA EN INICIO */}
              {activeScreen === 'dashboard' && (
                <div className="shrink-0 px-4 pt-1 pb-2 flex items-center justify-between gap-3 relative z-20">
                  <button
                    type="button"
                    onClick={handleOpenSettingsFromBubble}
                    className="flex items-center gap-3 text-left min-h-[44px] group"
                    aria-label="Abrir perfil y configuración"
                  >
                    <div className="w-10 h-10 rounded-full flex items-center justify-center ds-label shrink-0 transition-transform group-active:scale-95 bg-brand text-on-brand">
                      AL
                    </div>
                    <div className="min-w-0">
                      <p className="ds-card-title text-text-primary truncate max-w-[180px]">
                        Abarrotes La Esquina
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <ActionButton
                      variant="icon"
                      onClick={() => setShowMascotChat(true)}
                      ariaLabel={`Ayuda de ${currentMascot.defaultName}`}
                    >
                      <HelpCircle className="w-5 h-5" strokeWidth={1.75} />
                    </ActionButton>

                    <button
                      type="button"
                      onClick={() => setShowStockAlertsModal(true)}
                      className="relative w-11 h-11 min-w-[44px] min-h-[44px] rounded-[var(--radius-button)] flex items-center justify-center border bg-surface border-border text-brand hover:bg-brand-soft shadow-[var(--shadow-e1)] transition-colors shrink-0"
                      aria-label="Notificaciones de inventario"
                    >
                      <Bell className="w-5 h-5" strokeWidth={1.75} />
                      {lowOrEmptyItems.length > 0 && (
                        <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-[var(--radius-chip)] bg-warning-soft border border-warning/30 text-warning ds-mono-caption flex items-center justify-center">
                          {lowOrEmptyItems.length}
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* CONTENIDO DINÁMICO DE CADA PANTALLA */}
              <div className="flex-1 overflow-y-auto no-scrollbar relative z-10">
                {/* 1. DASHBOARD PRINCIPAL (Día | Semana | Mes) */}
                {activeScreen === 'dashboard' && (
                  <div className="px-4 pb-6 space-y-3 pt-2">
                    {/* Selector Día / Semana / Mes a ancho completo */}
                    <SegmentedControl
                      value={dashboardPeriod}
                      onChange={setDashboardPeriod}
                      options={[
                        { id: 'day', label: 'Día' },
                        { id: 'week', label: 'Semana' },
                        { id: 'month', label: 'Mes' },
                      ]}
                    />

                    {/* Tarjeta protagonista de Ventas */}
                    <SurfaceCard className="space-y-3">
                      <CardHeader
                        icon={<Wallet className="w-5 h-5" strokeWidth={1.75} />}
                        title={basePeriod.salesTitle}
                        actionLabel="Finanzas"
                        onAction={() => navigateToScreen('camera-sale')}
                      />

                      <p className="ds-figure-lg text-text-primary">
                        {formatMXN(periodSalesTotal)}
                      </p>

                      <ProgressBar
                        valuePct={periodCashPct}
                        tone="success"
                        trackTone="warning"
                        percentageText={`${periodCashPct}% cobrado`}
                      />

                      <div className="pt-2 border-t border-border divide-y divide-border">
                        <ListRow
                          title="Contado y transferencias"
                          value={formatMXN(periodCashTotal)}
                          valueClassName="text-success"
                        />
                        <ListRow
                          title="Fiado"
                          badge={
                            <StatusBadge tone="warning" mono>
                              {periodFiadoCount} pendientes
                            </StatusBadge>
                          }
                          value={formatMXN(periodFiadoTotal)}
                          valueClassName="text-warning"
                        />
                      </div>
                    </SurfaceCard>

                    {/* Fila de acciones: UNA acción primaria (Cobrar venta) + secundaria (Cámara) */}
                    <div className="grid grid-cols-2 gap-3">
                      <ActionButton
                        variant="primary"
                        size="lg"
                        className="w-full"
                        onClick={() => {
                          setPosSuccessMsg(null);
                          setShowQuickPosModal(true);
                        }}
                      >
                        <Calculator className="w-5 h-5" strokeWidth={1.75} />
                        Cobrar venta
                      </ActionButton>
                      <ActionButton
                        variant="secondary"
                        size="lg"
                        className="w-full"
                        ariaLabel="Agregar productos con cámara"
                        onClick={() => {
                          setAddMode('camera');
                          setCameraSaved(false);
                          navigateToScreen('add-product');
                        }}
                      >
                        <Camera className="w-5 h-5" strokeWidth={1.75} />
                        Cámara
                      </ActionButton>
                    </div>

                    {/* Alerta de stock */}
                    {lowOrEmptyItems.length > 0 && (
                      <SurfaceCard className="space-y-2">
                        <CardHeader
                          icon={<AlertTriangle className="w-5 h-5" strokeWidth={1.75} />}
                          title={`Alerta de stock (${lowOrEmptyItems.length})`}
                          actionLabel="Ver todos"
                          onAction={() => setShowStockAlertsModal(true)}
                        />
                        <div className="divide-y divide-border">
                          {lowOrEmptyItems.slice(0, 3).map((item) => (
                            <ListRow
                              key={item.id}
                              title={item.name}
                              subtitle={item.sku}
                              badge={
                                item.stock === 0 ? (
                                  <StatusBadge tone="danger">Agotado</StatusBadge>
                                ) : (
                                  <StatusBadge tone="warning" mono>
                                    Quedan {item.stock} ud
                                  </StatusBadge>
                                )
                              }
                            />
                          ))}
                        </div>
                      </SurfaceCard>
                    )}

                    {/* Productos más vendidos (barras en brand con % escrito) */}
                    <SurfaceCard className="space-y-3">
                      <CardHeader
                        icon={<TrendingUp className="w-5 h-5" strokeWidth={1.75} />}
                        title={`Más vendidos · ${basePeriod.label}`}
                        actionLabel="Inventario"
                        onAction={() => navigateToScreen('inventory')}
                      />
                      <div className="space-y-3">
                        {basePeriod.topProducts.map((prod) => (
                          <div key={prod.name} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="ds-label text-text-primary truncate pr-2">
                                {prod.name}
                              </span>
                              <span className="ds-mono-caption text-text-secondary shrink-0">
                                {prod.units} · {formatMXN(prod.revAmount)}
                              </span>
                            </div>
                            <ProgressBar
                              valuePct={parseInt(prod.pct, 10) || 0}
                              tone="brand"
                              percentageText={prod.pct}
                            />
                          </div>
                        ))}
                      </div>
                    </SurfaceCard>

                    {/* Mascota integrada en flujo (se oculta con el teclado abierto) */}
                    {!isKeyboardOpen && (
                      <MascotSupportCard
                        mascotId={selectedMascotId}
                        mascotName={currentMascot.defaultName}
                        tip={basePeriod.recommendation}
                        onAskMascot={() => setShowMascotChat(true)}
                        onGoToFiados={() => navigateToScreen('fiados')}
                      />
                    )}
                  </div>
                )}

                {/* 2. AGREGAR PRODUCTOS (CÁMARA / LIBRETA DE PAPEL / MANUAL) */}
                {activeScreen === 'add-product' && (
                  <div className="flex flex-col h-full">
                    <div className="px-4 pt-3 pb-3 space-y-3">
                      <ScreenHeader
                        title="Agregar productos"
                        subtitle="Por cámara, libreta escrita o manual"
                        onBack={() =>
                          setActiveScreen(
                            previousScreen === 'add-product' ? 'inventory' : previousScreen
                          )
                        }
                      />

                      <SegmentedControl
                        value={addMode}
                        onChange={(mode) => {
                          setAddMode(mode);
                          if (mode === 'camera') setCameraSaved(false);
                          if (mode === 'notebook') setNotebookImported(false);
                          if (mode === 'manual') setManualSaved(false);
                        }}
                        options={[
                          { id: 'camera', label: 'Cámara', icon: <Camera className="w-4 h-4" /> },
                          { id: 'notebook', label: 'Libreta', icon: <BookOpen className="w-4 h-4" /> },
                          { id: 'manual', label: 'Manual', icon: <PenLine className="w-4 h-4" /> },
                        ]}
                      />
                    </div>

                    {/* Modo Cámara en vivo */}
                    {addMode === 'camera' && (
                      <div className="flex-1 flex flex-col px-4 pb-4 space-y-3">
                        <div className="relative flex-1 rounded-[var(--radius-lg)] overflow-hidden bg-[var(--color-bezel)] border border-border min-h-[260px]">
                          <img
                            src="/src/assets/images/shelf_product_scan_1796086259250.jpg"
                            alt="Escaneo de producto en estante"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35" />
                          <div className="absolute inset-6 border-2 border-dashed border-white/80 rounded-[var(--radius-card)] pointer-events-none" />
                          <div className="absolute top-3 left-3 right-3 text-center">
                            <span className="ds-caption text-white bg-black/65 px-3 py-1.5 rounded-[var(--radius-input)] inline-block">
                              Apunta al producto o etiqueta de precio
                            </span>
                          </div>
                          {/* Ficha detectada */}
                          <div className="absolute bottom-3 left-3 right-3 bg-surface border border-border rounded-[var(--radius-card)] p-3 shadow-[var(--shadow-e2)]">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="ds-caption text-success">Detectado en estante</p>
                                <p className="ds-card-title text-text-primary truncate">
                                  Aceite Olio Dei Fiori 750ml
                                </p>
                                <p className="ds-mono-caption text-text-secondary mt-0.5">
                                  {formatMXN(129.9)} · 6 ud
                                </p>
                              </div>
                              <ActionButton
                                variant="primary"
                                size="sm"
                                onClick={handleSaveCameraProduct}
                              >
                                {cameraSaved ? (
                                  <>
                                    <Check className="w-4 h-4" />
                                    Guardado
                                  </>
                                ) : (
                                  'Guardar'
                                )}
                              </ActionButton>
                            </div>
                          </div>
                        </div>

                        {cameraSaved && (
                          <div className="p-3 rounded-[var(--radius-input)] bg-success-soft border border-success/25 flex items-center justify-between gap-2 ds-caption text-success">
                            <span>+6 ud agregadas al inventario</span>
                            <button
                              type="button"
                              onClick={() => setActiveScreen('inventory')}
                              className="min-h-[44px] px-2 ds-caption text-brand underline shrink-0"
                            >
                              Ver inventario
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Modo Digitalizar Libreta de Papel */}
                    {addMode === 'notebook' && (
                      <div className="flex-1 flex flex-col px-4 pb-4 space-y-3 overflow-y-auto no-scrollbar">
                        <div className="relative h-28 rounded-[var(--radius-lg)] overflow-hidden bg-[var(--color-bezel)] shrink-0 border border-border">
                          <img
                            src="/src/assets/images/handwritten_notebook_inventory_1796086259182.jpg"
                            alt="Libreta manuscrita de inventario"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                          <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white">
                            <span className="ds-caption">{notebookRows.length} renglones leídos</span>
                            <span className="ds-mono-caption bg-black/60 px-2 py-0.5 rounded-[var(--radius-input)]">
                              Editable
                            </span>
                          </div>
                        </div>

                        <SurfaceCard className="flex-1 flex flex-col space-y-3">
                          <CardHeader title="Confirma antes de importar" />

                          <div className="divide-y divide-border flex-1">
                            {notebookRows.map((row) => (
                              <div
                                key={row.id}
                                className={`py-3 space-y-2 ${
                                  row.needsReview ? 'bg-warning-soft -mx-2 px-2 rounded-[var(--radius-input)]' : ''
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={row.name}
                                    onChange={(e) => {
                                      setNotebookImported(false);
                                      const val = e.target.value;
                                      setNotebookRows((prev) =>
                                        prev.map((r) => (r.id === row.id ? { ...r, name: val } : r))
                                      );
                                    }}
                                    aria-label="Nombre del producto en libreta"
                                    className="flex-1 min-h-[44px] px-3 rounded-[var(--radius-input)] border border-border bg-surface-muted ds-label text-text-primary min-w-0 focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none"
                                  />
                                  <ActionButton
                                    size="sm"
                                    variant={row.needsReview ? 'primary' : 'secondary'}
                                    onClick={() =>
                                      setNotebookRows((prev) =>
                                        prev.map((r) =>
                                          r.id === row.id ? { ...r, needsReview: false } : r
                                        )
                                      )
                                    }
                                  >
                                    {row.needsReview ? 'Confirmar' : 'Listo'}
                                  </ActionButton>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <label className="flex items-center gap-2 bg-surface-muted border border-border rounded-[var(--radius-input)] px-3 min-h-[44px]">
                                    <span className="ds-caption text-text-secondary">Ud:</span>
                                    <input
                                      type="number"
                                      min="0"
                                      value={row.qty}
                                      onChange={(e) => {
                                        setNotebookImported(false);
                                        const val = Math.max(0, parseInt(e.target.value || '0', 10) || 0);
                                        setNotebookRows((prev) =>
                                          prev.map((r) => (r.id === row.id ? { ...r, qty: val } : r))
                                        );
                                      }}
                                      className="w-full bg-transparent ds-mono-label text-text-primary focus:outline-none"
                                    />
                                  </label>
                                  <label className="flex items-center gap-2 bg-surface-muted border border-border rounded-[var(--radius-input)] px-3 min-h-[44px]">
                                    <span className="ds-caption text-text-secondary">$</span>
                                    <input
                                      type="number"
                                      min="0"
                                      step="0.5"
                                      value={row.price}
                                      onChange={(e) => {
                                        setNotebookImported(false);
                                        const val = Math.max(0, parseFloat(e.target.value || '0') || 0);
                                        setNotebookRows((prev) =>
                                          prev.map((r) => (r.id === row.id ? { ...r, price: val } : r))
                                        );
                                      }}
                                      className="w-full bg-transparent ds-mono-label text-text-primary focus:outline-none"
                                    />
                                  </label>
                                </div>
                              </div>
                            ))}
                          </div>

                          <ActionButton
                            variant="primary"
                            size="lg"
                            className="w-full"
                            onClick={handleImportNotebookProducts}
                          >
                            {notebookImported ? (
                              <>
                                <Check className="w-4 h-4" />
                                {notebookRows.length} productos importados
                              </>
                            ) : (
                              `Importar ${notebookRows.length} productos`
                            )}
                          </ActionButton>

                          {notebookImported && (
                            <div className="p-3 rounded-[var(--radius-input)] bg-success-soft border border-success/25 flex items-center justify-between gap-2 ds-caption text-success">
                              <span>Productos guardados en tu inventario</span>
                              <button
                                type="button"
                                onClick={() => setActiveScreen('inventory')}
                                className="min-h-[44px] px-2 ds-caption text-brand underline shrink-0"
                              >
                                Ver inventario
                              </button>
                            </div>
                          )}
                        </SurfaceCard>
                      </div>
                    )}

                    {/* Modo Manual */}
                    {addMode === 'manual' && (
                      <div className="px-4 pb-4 space-y-3">
                        <SurfaceCard className="space-y-3">
                          <CardHeader title="Nuevo producto" />
                          <p className="ds-caption text-text-secondary">
                            Úsalo para artículos sin etiqueta o para sumar existencias.
                          </p>
                          <div>
                            <label className="block ds-caption text-text-secondary mb-1">
                              Nombre del producto
                            </label>
                            <input
                              type="text"
                              value={manualName}
                              onChange={(e) => {
                                setManualSaved(false);
                                setManualName(e.target.value);
                              }}
                              className={FIELD_INPUT_CLASS}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block ds-caption text-text-secondary mb-1">
                                Precio venta ($)
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="0.5"
                                value={manualPrice}
                                onChange={(e) => {
                                  setManualSaved(false);
                                  setManualPrice(e.target.value);
                                }}
                                className={FIELD_INPUT_MONO_CLASS}
                              />
                            </div>
                            <div>
                              <label className="block ds-caption text-text-secondary mb-1">
                                Existencia inicial
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={manualQty}
                                onChange={(e) => {
                                  setManualSaved(false);
                                  setManualQty(e.target.value);
                                }}
                                className={FIELD_INPUT_MONO_CLASS}
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block ds-caption text-text-secondary mb-1">
                              Fecha próxima a caducar (opcional)
                            </label>
                            <input
                              type="date"
                              value={manualExpiry}
                              onChange={(e) => {
                                setManualSaved(false);
                                setManualExpiry(e.target.value);
                              }}
                              className={FIELD_INPUT_MONO_CLASS}
                            />
                          </div>
                          <ActionButton
                            variant="primary"
                            size="lg"
                            className="w-full"
                            onClick={handleSaveManualProduct}
                          >
                            {manualSaved ? (
                              <>
                                <Check className="w-4 h-4" />
                                Guardado en inventario
                              </>
                            ) : (
                              'Guardar producto'
                            )}
                          </ActionButton>

                          {manualSaved && (
                            <div className="p-3 rounded-[var(--radius-input)] bg-success-soft border border-success/25 flex items-center justify-between gap-2 ds-caption text-success">
                              <span>Producto agregado correctamente</span>
                              <button
                                type="button"
                                onClick={() => setActiveScreen('inventory')}
                                className="min-h-[44px] px-2 ds-caption text-brand underline shrink-0"
                              >
                                Ver inventario
                              </button>
                            </div>
                          )}
                        </SurfaceCard>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. INVENTARIO (CHIPS + LISTROW + STATUSBADGE + BOTÓN FIJO ESCANEAR PRODUCTO) */}
                {activeScreen === 'inventory' && (
                  <div className="flex flex-col min-h-full relative">
                    <div className="flex-1 px-4 pb-24 pt-3 space-y-3">
                      <ScreenHeader
                        title="Inventario"
                        subtitle="Toca un producto para ajustar stock o precio"
                        action={
                          <ActionButton
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setAddMode('manual');
                              setManualSaved(false);
                              navigateToScreen('add-product');
                            }}
                          >
                            <Plus className="w-4 h-4" strokeWidth={1.75} />
                            Producto
                          </ActionButton>
                        }
                      />

                      {/* Buscador con TextField y cámara */}
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <TextField
                            value={invSearch}
                            onChange={(e) => setInvSearch(e.target.value)}
                            placeholder="Buscar nombre o código..."
                            leadingIcon={<Search className="w-4 h-4" strokeWidth={1.75} />}
                          />
                        </div>
                        <ActionButton
                          variant="icon"
                          ariaLabel="Consultar con cámara"
                          onClick={() => {
                            setAddMode('camera');
                            setCameraSaved(false);
                            navigateToScreen('add-product');
                          }}
                        >
                          <ScanLine className="w-5 h-5" strokeWidth={1.75} />
                        </ActionButton>
                      </div>

                      {/* Filtros en Chips: Todos | Stock bajo | Agotados | Por surtir */}
                      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                        <Chip active={invFilter === 'all'} onClick={() => setInvFilter('all')}>
                          Todos (<span className="ds-mono-caption">{inventoryList.length}</span>)
                        </Chip>
                        <Chip active={invFilter === 'low'} onClick={() => setInvFilter('low')}>
                          Stock bajo (<span className="ds-mono-caption">{lowOnlyItems.length}</span>)
                        </Chip>
                        <Chip active={invFilter === 'empty'} onClick={() => setInvFilter('empty')}>
                          Agotados (<span className="ds-mono-caption">{outOfStockItems.length}</span>)
                        </Chip>
                        <Chip
                          active={invFilter === 'restock'}
                          onClick={() => setInvFilter('restock')}
                          icon={<ShoppingCart className="w-4 h-4" strokeWidth={1.75} />}
                        >
                          Por surtir (<span className="ds-mono-caption">{restockList.length}</span>)
                        </Chip>
                      </div>

                      {restockBanner && (
                        <div className="p-3 rounded-[var(--radius-input)] bg-success-soft border border-success/25 flex items-center justify-between gap-2 ds-caption text-success">
                          <span className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                            {restockBanner}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRestockBanner(null)}
                            className="text-success p-2 min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
                            aria-label="Cerrar aviso"
                          >
                            <X className="w-4 h-4" strokeWidth={1.75} />
                          </button>
                        </div>
                      )}

                      {/* Aviso de productos próximos a caducar */}
                      {invFilter !== 'restock' && expiringSoonItems.length > 0 && (
                        <div className="p-3 rounded-[var(--radius-input)] bg-warning-soft border border-warning/25 ds-caption text-warning flex items-center gap-2">
                          <Clock className="w-4 h-4 text-warning shrink-0" strokeWidth={1.75} />
                          <span>
                            <span className="ds-mono-caption">{expiringSoonItems.length}</span>{' '}
                            {expiringSoonItems.length === 1 ? 'producto vence' : 'productos vencen'} en los próximos 5 días
                          </span>
                        </div>
                      )}

                      {/* Vista Lista por surtir */}
                      {invFilter === 'restock' ? (
                        <div className="space-y-3">
                          {restockList.length === 0 ? (
                            <EmptyState
                              mascotId={!isKeyboardOpen ? selectedMascotId : undefined}
                              title="Tu lista por surtir está vacía"
                              description="Toca cualquier producto en Inventario o en Alerta de stock para anotarlo en tu pedido."
                              actionLabel="Ver inventario"
                              onAction={() => setInvFilter('all')}
                            />
                          ) : (
                            restockList.map((entry) => (
                              <SurfaceCard key={entry.id} className="space-y-3">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="ds-label text-text-primary truncate">{entry.name}</p>
                                    <p className="ds-mono-caption text-text-secondary mt-0.5">
                                      {entry.sku} · Costo est. {formatMXN(entry.qtyToBuy * entry.unitCost)}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setRestockList((prev) => prev.filter((r) => r.id !== entry.id))}
                                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[var(--radius-button)] flex items-center justify-center text-text-muted hover:text-danger hover:bg-danger-soft shrink-0 transition-colors"
                                    aria-label={`Quitar ${entry.name} de la lista`}
                                  >
                                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                                  </button>
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setRestockList((prev) =>
                                          prev.map((r) =>
                                            r.id === entry.id ? { ...r, qtyToBuy: Math.max(1, r.qtyToBuy - 1) } : r
                                          )
                                        )
                                      }
                                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[var(--radius-button)] bg-surface-muted border border-border flex items-center justify-center text-brand hover:bg-brand-soft transition-colors"
                                      aria-label="Disminuir cantidad a surtir"
                                    >
                                      <Minus className="w-4 h-4" strokeWidth={1.75} />
                                    </button>
                                    <span className="w-14 text-center ds-mono-label text-text-primary">
                                      {entry.qtyToBuy} ud
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setRestockList((prev) =>
                                          prev.map((r) =>
                                            r.id === entry.id ? { ...r, qtyToBuy: r.qtyToBuy + 1 } : r
                                          )
                                        )
                                      }
                                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[var(--radius-button)] bg-surface-muted border border-border flex items-center justify-center text-brand hover:bg-brand-soft transition-colors"
                                      aria-label="Aumentar cantidad a surtir"
                                    >
                                      <Plus className="w-4 h-4" strokeWidth={1.75} />
                                    </button>
                                  </div>

                                  <ActionButton
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => handleCompleteRestockItem(entry.id)}
                                  >
                                    <Check className="w-4 h-4" strokeWidth={1.75} />
                                    Ya se surtió
                                  </ActionButton>
                                </div>
                              </SurfaceCard>
                            ))
                          )}
                        </div>
                      ) : (
                        /* Lista de existencias con ListRow + StatusBadge */
                        <div className="space-y-3">
                          {filteredInventory.length === 0 ? (
                            <EmptyState
                              mascotId={!isKeyboardOpen ? selectedMascotId : undefined}
                              title="Sin productos en esta vista"
                              description="No encontramos artículos con ese filtro o búsqueda."
                              actionLabel="Ver todos los productos"
                              onAction={() => {
                                setInvFilter('all');
                                setInvSearch('');
                              }}
                            />
                          ) : (
                            <SurfaceCard className="p-2 divide-y divide-border">
                              {filteredInventory.map((item) => {
                                const expiryInfo = getExpiryInfo(item.expiresAt);
                                return (
                                  <ListRow
                                    key={item.id}
                                    className="px-2 py-2"
                                    onClick={() => handleOpenProductEditor(item)}
                                    title={item.name}
                                    subtitle={
                                      <span>
                                        <span className="ds-mono-caption">{item.sku}</span> · {item.category}
                                        {expiryInfo ? ` · ${expiryInfo.label}` : ''}
                                      </span>
                                    }
                                    badge={
                                      item.stock === 0 ? (
                                        <StatusBadge tone="danger">Agotado</StatusBadge>
                                      ) : item.stock <= 4 ? (
                                        <StatusBadge tone="warning" mono>
                                          {item.stock} ud
                                        </StatusBadge>
                                      ) : (
                                        <StatusBadge tone="success" mono>
                                          {item.stock} ud
                                        </StatusBadge>
                                      )
                                    }
                                    value={formatMXN(item.price)}
                                  />
                                );
                              })}
                            </SurfaceCard>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Botón primario único fijo al fondo */}
                    <div className="sticky bottom-0 px-4 py-3 bg-bg/95 backdrop-blur-xs border-t border-border">
                      <ActionButton
                        variant="primary"
                        size="lg"
                        className="w-full"
                        onClick={() => {
                          setAddMode('camera');
                          setCameraSaved(false);
                          navigateToScreen('add-product');
                        }}
                      >
                        <Camera className="w-5 h-5" strokeWidth={1.75} />
                        Escanear producto
                      </ActionButton>
                    </div>

                    {/* Hoja inferior rápida para editar stock, precio, caducidad, surtir o eliminar producto */}
                    {editingProductId && (() => {
                      const target = inventoryList.find((i) => i.id === editingProductId);
                      if (!target) return null;
                      const alreadyInRestock = restockList.some((r) => r.productId === target.id);
                      return (
                        <BottomSheet
                          title={target.name}
                          subtitle={`${target.sku} · ${target.category}`}
                          onClose={() => {
                            setEditingProductId(null);
                            setConfirmDeleteProduct(false);
                          }}
                          closeLabel="Cerrar edición de producto"
                        >
                          <form onSubmit={handleSaveProductEdit} className="space-y-3">
                            {/* Ajustar unidades */}
                            <div className="bg-surface-muted border border-border rounded-[var(--radius-input)] p-3 flex items-center justify-between gap-2">
                              <div>
                                <p className="ds-label text-text-primary">Existencias</p>
                                <p className="ds-caption text-text-secondary">Suma o resta unidades</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setEditProductStock((s) => Math.max(0, s - 1))}
                                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[var(--radius-button)] bg-surface border border-border flex items-center justify-center text-brand active:scale-95"
                                  aria-label="Restar una unidad"
                                >
                                  <Minus className="w-4 h-4" strokeWidth={1.75} />
                                </button>
                                <span className="w-12 text-center ds-figure-md text-text-primary">
                                  {editProductStock}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setEditProductStock((s) => s + 1)}
                                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[var(--radius-button)] bg-brand text-on-brand flex items-center justify-center active:scale-95"
                                  aria-label="Sumar una unidad"
                                >
                                  <Plus className="w-4 h-4" strokeWidth={1.75} />
                                </button>
                              </div>
                            </div>

                            {/* Precio y fecha próxima a caducar */}
                            <div className="grid grid-cols-2 gap-3">
                              <TextField
                                label="Precio venta ($)"
                                type="number"
                                min="0"
                                step="0.5"
                                mono
                                value={editProductPrice}
                                onChange={(e) => setEditProductPrice(e.target.value)}
                              />
                              <TextField
                                label="Caducidad (opcional)"
                                type="date"
                                mono
                                value={editProductExpiry}
                                onChange={(e) => setEditProductExpiry(e.target.value)}
                              />
                            </div>

                            {/* Mandar a lista por surtir */}
                            <ActionButton
                              variant="secondary"
                              className="w-full"
                              disabled={alreadyInRestock}
                              onClick={() => {
                                handleAddToRestockList(target, 12);
                                setEditingProductId(null);
                              }}
                            >
                              <ShoppingCart className="w-4 h-4" strokeWidth={1.75} />
                              {alreadyInRestock ? 'Ya está en Lista por surtir' : 'Agregar a lista por surtir'}
                            </ActionButton>

                            {/* Confirmación explícita para acción destructiva */}
                            {confirmDeleteProduct ? (
                              <div className="p-3 rounded-[var(--radius-input)] bg-danger-soft border border-danger/25 space-y-2">
                                <p className="ds-caption text-danger">
                                  ¿Eliminar {target.name} del inventario?
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                  <ActionButton
                                    variant="secondary"
                                    onClick={() => setConfirmDeleteProduct(false)}
                                  >
                                    Cancelar
                                  </ActionButton>
                                  <ActionButton
                                    variant="danger"
                                    onClick={handleDeleteInventoryProduct}
                                  >
                                    Sí, eliminar
                                  </ActionButton>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 pt-1">
                                <ActionButton
                                  variant="danger"
                                  onClick={() => setConfirmDeleteProduct(true)}
                                >
                                  <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                                  Eliminar
                                </ActionButton>
                                <ActionButton
                                  type="submit"
                                  variant="primary"
                                  className="flex-1"
                                >
                                  Guardar cambios
                                </ActionButton>
                              </div>
                            )}
                          </form>
                        </BottomSheet>
                      );
                    })()}
                  </div>
                )}

                {/* 4. FINANZAS (CUÁNTO VENDISTE EN EFECTIVO/CONTADO, TRANSFER/TARJETA Y FIADO, MOVIMIENTOS Y FIADOS) */}
                {activeScreen === 'camera-sale' && (
                  <div className="px-4 pb-6 pt-3 space-y-3 relative min-h-full">
                    <ScreenHeader
                      title="Finanzas"
                      subtitle="Lo que vendiste y lo que compraste"
                      action={
                        <ActionButton
                          variant="secondary"
                          size="sm"
                          onClick={() => setShowFinanceRegisterModal(true)}
                        >
                          <Plus className="w-4 h-4" strokeWidth={1.75} />
                          Registrar
                        </ActionButton>
                      }
                    />

                    {/* Sub-pestañas simples: Resumen | Movimientos | Fiados */}
                    <SegmentedControl
                      value={salesFinanceTab}
                      onChange={setSalesFinanceTab}
                      options={[
                        { id: 'summary', label: 'Resumen' },
                        { id: 'transactions', label: 'Movimientos' },
                        { id: 'fiados', label: 'Fiados' },
                      ]}
                    />

                    {/* Subtab 1: Resumen conectado en tiempo real */}
                    {salesFinanceTab === 'summary' && (
                      <div className="space-y-3">
                        {/* Total vendido */}
                        <SurfaceCard elevated className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="ds-label text-text-secondary">
                              Total vendido esta semana
                            </span>
                            <span className="ds-mono-caption text-text-secondary">
                              {financeSalesCount} ventas
                            </span>
                          </div>
                          <p className="ds-figure-lg text-text-primary">
                            {formatMXN(financeTotalSales)}
                          </p>

                          {/* Barra proporcional semántica: Efectivo (success) | Transferencia (info) | Fiado (warning) */}
                          <div className="h-2 w-full rounded-full overflow-hidden flex bg-surface-muted">
                            <div className="h-full bg-success" style={{ width: `${financeCashPct}%` }} />
                            <div className="h-full bg-info" style={{ width: `${financeTransferPct}%` }} />
                            <div className="h-full bg-warning" style={{ width: `${financeFiadoPct}%` }} />
                          </div>

                          <div className="pt-3 border-t border-border grid grid-cols-3 divide-x divide-border">
                            <div className="pr-2">
                              <span className="ds-caption text-text-secondary block">Ya cobrado</span>
                              <span className="ds-mono-label text-success mt-0.5 block">
                                {formatMXN(financeCollectedTotal)}
                              </span>
                            </div>
                            <div className="px-2">
                              <span className="ds-caption text-text-secondary block">Por cobrar</span>
                              <span className="ds-mono-label text-warning mt-0.5 block">
                                {formatMXN(totalFiadoBalance)}
                              </span>
                            </div>
                            <div className="pl-2">
                              <span className="ds-caption text-text-secondary block">Compras</span>
                              <span className="ds-mono-label text-danger mt-0.5 block">
                                {formatMXN(financeTotalPurchases)}
                              </span>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-border space-y-2">
                            <ActionButton
                              variant="primary"
                              className="w-full"
                              onClick={() => setShowCashCutModal(true)}
                            >
                              <Calculator className="w-4 h-4" />
                              Hacer corte del día
                            </ActionButton>

                            {lastCashCut && (
                              <div className="p-3 rounded-[var(--radius-input)] bg-surface-muted border border-border ds-caption flex items-center justify-between gap-2">
                                <span className="text-text-secondary">
                                  Corte <span className="ds-mono-caption">{lastCashCut.time}</span> · Contado{' '}
                                  <span className="ds-mono-caption">{formatMXN(lastCashCut.counted)}</span>
                                </span>
                                <span
                                  className={`ds-mono-caption shrink-0 ${
                                    Math.abs(lastCashCut.diff) <= 0.5
                                      ? 'text-success'
                                      : lastCashCut.diff > 0
                                      ? 'text-info'
                                      : 'text-danger'
                                  }`}
                                >
                                  {Math.abs(lastCashCut.diff) <= 0.5
                                    ? 'Cuadró'
                                    : lastCashCut.diff > 0
                                    ? `+${formatMXN(lastCashCut.diff)}`
                                    : `-${formatMXN(Math.abs(lastCashCut.diff))}`}
                                </span>
                              </div>
                            )}
                          </div>
                        </SurfaceCard>

                        {/* Cuánto vendiste en Efectivo/Contado, Transfer/Tarjeta y Fiado */}
                        <SurfaceCard className="space-y-3">
                          <CardHeader
                            icon={<Wallet className="w-5 h-5" strokeWidth={1.75} />}
                            title="Cómo te pagaron"
                          />

                          {[
                            {
                              label: 'Efectivo y contado',
                              hint: 'Dinero directo en caja y abonos',
                              amount: formatMXN(financeCashTotal),
                              pct: `${financeCashPct}%`,
                              pctNum: financeCashPct,
                              tone: 'success' as const,
                              textColor: 'text-success',
                            },
                            {
                              label: 'Transferencia y tarjeta',
                              hint: 'Pagos por CoDi, banco o terminal',
                              amount: formatMXN(financeTransferTotal),
                              pct: `${financeTransferPct}%`,
                              pctNum: financeTransferPct,
                              tone: 'brand' as const,
                              textColor: 'text-info',
                            },
                            {
                              label: 'Fiado',
                              hint: 'Lo que dejaste apuntado',
                              amount: formatMXN(financeFiadoTotal),
                              pct: `${financeFiadoPct}%`,
                              pctNum: financeFiadoPct,
                              tone: 'warning' as const,
                              textColor: 'text-warning',
                            },
                          ].map((row) => (
                            <div key={row.label} className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="ds-label text-text-primary">{row.label}</p>
                                  <p className="ds-caption text-text-secondary">{row.hint}</p>
                                </div>
                                <div className="text-right shrink-0">
                                  <p className={`ds-mono-label ${row.textColor}`}>
                                    {row.amount}
                                  </p>
                                </div>
                              </div>
                              <ProgressBar
                                valuePct={row.pctNum}
                                tone={row.tone}
                                percentageText={row.pct}
                              />
                            </div>
                          ))}
                        </SurfaceCard>

                        {/* Cuánto vendiste por día de la semana */}
                        <SurfaceCard className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="ds-card-title text-text-primary">Ventas por día</h4>
                            <span className="ds-mono-caption text-text-secondary">Lun – Dom</span>
                          </div>
                          <div className="grid grid-cols-7 gap-2 items-end h-24 pt-2">
                            {[
                              { day: 'L', h: '52%', val: '$2.8k' },
                              { day: 'M', h: '64%', val: '$3.4k' },
                              { day: 'M', h: '58%', val: '$3.1k' },
                              { day: 'J', h: '70%', val: '$3.6k' },
                              { day: 'V', h: '92%', val: '$4.8k' },
                              { day: 'S', h: '100%', val: '$5.1k' },
                              { day: 'D', h: '44%', val: '$1.9k' },
                            ].map((bar, idx) => (
                              <div key={idx} className="flex flex-col items-center justify-end h-full gap-1">
                                <div className="w-full flex-1 flex items-end justify-center">
                                  <div
                                    className={`w-full max-w-[20px] rounded-t-[var(--radius-sm)] ${
                                      idx === 5 ? 'bg-success' : 'bg-border'
                                    }`}
                                    style={{ height: bar.h }}
                                    title={bar.val}
                                  />
                                </div>
                                <span className="ds-mono-caption text-text-secondary">{bar.day}</span>
                              </div>
                            ))}
                          </div>
                        </SurfaceCard>
                      </div>
                    )}

                    {/* Subtab 2: Movimientos (Solo filtro: Ventas vs Lo que se compró) */}
                    {salesFinanceTab === 'transactions' && (
                      <div className="space-y-3">
                        <SegmentedControl
                          value={txFilter}
                          onChange={setTxFilter}
                          options={[
                            { id: 'all', label: 'Todos' },
                            { id: 'sales', label: 'Ventas' },
                            { id: 'purchases', label: 'Compras' },
                          ]}
                        />

                        <SurfaceCard className="p-0 overflow-hidden divide-y divide-border">
                          {transactions
                            .filter((tx) =>
                              txFilter === 'all'
                                ? true
                                : txFilter === 'sales'
                                ? tx.isIncome
                                : !tx.isIncome
                            )
                            .map((tx) => (
                              <div key={tx.id} className="p-4 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-3 min-w-0">
                                  <div
                                    className={`w-10 h-10 rounded-[var(--radius-input)] flex items-center justify-center shrink-0 ${
                                      tx.isIncome
                                        ? tx.method === 'Fiado'
                                          ? 'bg-warning-soft text-warning'
                                          : 'bg-success-soft text-success'
                                        : 'bg-danger-soft text-danger'
                                    }`}
                                  >
                                    {tx.isIncome ? (
                                      <ArrowDownLeft className="w-4 h-4" />
                                    ) : (
                                      <ArrowUpRight className="w-4 h-4" />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="ds-label text-text-primary truncate">{tx.title}</p>
                                    <p className="ds-mono-caption text-text-secondary">
                                      {tx.time} · {tx.method}
                                    </p>
                                  </div>
                                </div>
                                <span
                                  className={`ds-mono-label shrink-0 ${
                                    tx.isIncome
                                      ? tx.method === 'Fiado'
                                        ? 'text-warning'
                                        : 'text-success'
                                      : 'text-danger'
                                  }`}
                                >
                                  {tx.isIncome ? '+' : '-'}
                                  {formatMXN(tx.amount)}
                                </span>
                              </div>
                            ))}
                        </SurfaceCard>
                      </div>
                    )}

                    {/* Subtab 3: Fiados rápido dentro de Finanzas */}
                    {salesFinanceTab === 'fiados' && (
                      <div className="space-y-3">
                        <SurfaceCard className="flex items-center justify-between gap-3">
                          <div>
                            <p className="ds-caption text-text-secondary">Total que te deben</p>
                            <p className="ds-figure-md text-warning mt-0.5">
                              {formatMXN(totalFiadoBalance)}
                            </p>
                          </div>
                          <ActionButton
                            variant="secondary"
                            size="sm"
                            onClick={() => navigateToScreen('fiados')}
                          >
                            Ver fiados
                          </ActionButton>
                        </SurfaceCard>

                        <SurfaceCard className="p-2 divide-y divide-border">
                          {fiados.map((person) => (
                            <ListRow
                              key={person.id}
                              className="px-2 py-2"
                              leading={
                                <div
                                  className={`w-10 h-10 rounded-full flex items-center justify-center ds-caption ${getAvatarToneClass(person.name)}`}
                                  aria-hidden="true"
                                >
                                  {getPersonInitials(person.name)}
                                </div>
                              }
                              title={person.name}
                              subtitle={person.note}
                              value={formatMXN(person.balance)}
                              valueClassName={
                                person.balance === 0
                                  ? 'text-success'
                                  : person.days >= 15
                                  ? 'text-danger'
                                  : 'text-warning'
                              }
                            />
                          ))}
                        </SurfaceCard>
                      </div>
                    )}

                    {/* Sheet interno para registrar movimientos/ventas/compras (Manual o Foto a libreta) */}
                    {showFinanceRegisterModal && (
                      <BottomSheet
                        title="Registrar venta o compra"
                        onClose={() => setShowFinanceRegisterModal(false)}
                        closeLabel="Cerrar registro"
                      >
                        <SegmentedControl
                          value={financeRegMode}
                          onChange={setFinanceRegMode}
                          options={[
                            { id: 'manual', label: 'Manual', icon: <PenLine className="w-4 h-4" /> },
                            { id: 'notebook', label: 'Foto libreta', icon: <BookOpen className="w-4 h-4" /> },
                          ]}
                        />

                        {/* Modo A: Registro Manual */}
                        {financeRegMode === 'manual' && (
                          <form onSubmit={handleAddManualTransaction} className="space-y-3">
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => setManualTxKind('sale')}
                                className={`min-h-[44px] rounded-[var(--radius-button)] ds-label border transition-colors ${
                                  manualTxKind === 'sale'
                                    ? 'bg-brand text-on-brand border-brand'
                                    : 'bg-surface-muted text-text-secondary border-border hover:text-text-primary'
                                }`}
                              >
                                Venta
                              </button>
                              <button
                                type="button"
                                onClick={() => setManualTxKind('purchase')}
                                className={`min-h-[44px] rounded-[var(--radius-button)] ds-label border transition-colors ${
                                  manualTxKind === 'purchase'
                                    ? 'bg-brand text-on-brand border-brand'
                                    : 'bg-surface-muted text-text-secondary border-border hover:text-text-primary'
                                }`}
                              >
                                Compra
                              </button>
                            </div>

                            {manualTxKind === 'sale' && (
                              <div>
                                <label className="block ds-caption text-text-secondary mb-1">
                                  Forma de pago
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                  {(['Efectivo', 'Transf. / Tarjeta', 'Fiado'] as const).map((m) => (
                                    <button
                                      key={m}
                                      type="button"
                                      onClick={() => setManualTxMethod(m)}
                                      className={`min-h-[44px] px-2 rounded-[var(--radius-button)] ds-caption border transition-colors ${
                                        manualTxMethod === m
                                          ? 'bg-brand text-on-brand border-brand'
                                          : 'bg-surface-muted text-text-secondary border-border hover:text-text-primary'
                                      }`}
                                    >
                                      {m === 'Transf. / Tarjeta' ? 'Transf. / Tarj.' : m}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div>
                              <label className="block ds-caption text-text-secondary mb-1">
                                {manualTxKind === 'sale' ? '¿Qué vendiste?' : '¿Qué compraste?'}
                              </label>
                              <input
                                type="text"
                                required
                                value={manualTxTitle}
                                onChange={(e) => setManualTxTitle(e.target.value)}
                                placeholder={
                                  manualTxKind === 'sale'
                                    ? 'Ej. Refrescos y pan de caja'
                                    : 'Ej. Compra de leche (10 ud)'
                                }
                                className={FIELD_INPUT_CLASS}
                              />
                            </div>

                            <div>
                              <label className="block ds-caption text-text-secondary mb-1">
                                Monto ($)
                              </label>
                              <input
                                type="number"
                                required
                                min="0.5"
                                step="0.5"
                                value={manualTxAmount}
                                onChange={(e) => setManualTxAmount(e.target.value)}
                                placeholder="0.00"
                                className={FIELD_INPUT_MONO_CLASS}
                              />
                            </div>

                            <ActionButton type="submit" variant="primary" size="lg" className="w-full">
                              Guardar movimiento
                            </ActionButton>
                          </form>
                        )}

                        {/* Modo B: Foto a una libreta (concepto, forma de pago y monto editables) */}
                        {financeRegMode === 'notebook' && (
                          <div className="space-y-3">
                            <div className="relative h-28 rounded-[var(--radius-card)] overflow-hidden bg-[var(--color-bezel)] border border-border">
                              <img
                                src={
                                  financeNotebookPhotoUrl ||
                                  '/src/assets/images/handwritten_notebook_inventory_1796086259182.jpg'
                                }
                                alt="Libreta de ventas y compras"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
                                <span className="ds-caption text-white">
                                  {financeNotebookRows.length} apuntes editables
                                </span>
                                <label className="min-h-[44px] px-3 rounded-[var(--radius-button)] bg-surface text-brand ds-caption inline-flex items-center gap-1.5 cursor-pointer border border-border">
                                  <Camera className="w-4 h-4" />
                                  Subir foto
                                  <input
                                    type="file"
                                    accept="image/*"
                                    capture="environment"
                                    onChange={handleFinanceNotebookPhotoUpload}
                                    className="hidden"
                                  />
                                </label>
                              </div>
                            </div>

                            <div className="bg-surface-muted border border-border rounded-[var(--radius-input)] divide-y divide-border">
                              {financeNotebookRows.map((row) => (
                                <div
                                  key={row.id}
                                  className={`p-3 space-y-2 ${
                                    row.needsReview ? 'bg-warning-soft' : ''
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      value={row.title}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setFinanceNotebookRows((prev) =>
                                          prev.map((r) => (r.id === row.id ? { ...r, title: val } : r))
                                        );
                                      }}
                                      placeholder="Concepto..."
                                      aria-label="Concepto del apunte"
                                      className="flex-1 min-h-[44px] px-3 rounded-[var(--radius-input)] border border-border bg-surface ds-label text-text-primary min-w-0 focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none"
                                    />
                                    <div className="flex items-center bg-surface border border-border rounded-[var(--radius-input)] px-2.5 min-h-[44px] w-24 shrink-0">
                                      <span className="ds-mono-caption text-text-secondary mr-1">$</span>
                                      <input
                                        type="number"
                                        min="0"
                                        step="0.5"
                                        value={row.amount}
                                        onChange={(e) => {
                                          const val = Math.max(0, parseFloat(e.target.value || '0') || 0);
                                          setFinanceNotebookRows((prev) =>
                                            prev.map((r) => (r.id === row.id ? { ...r, amount: val } : r))
                                          );
                                        }}
                                        aria-label="Monto del apunte"
                                        className="w-full bg-transparent ds-mono-label text-text-primary focus:outline-none"
                                      />
                                    </div>
                                  </div>

                                  <div className="flex items-center justify-between gap-2">
                                    <div className="grid grid-cols-4 gap-1 flex-1">
                                      {(
                                        [
                                          { method: 'Efectivo' as TxType, label: 'Efectivo', isIncome: true },
                                          { method: 'Transf. / Tarjeta' as TxType, label: 'Transf.', isIncome: true },
                                          { method: 'Fiado' as TxType, label: 'Fiado', isIncome: true },
                                          { method: 'Compra' as TxType, label: 'Compra', isIncome: false },
                                        ]
                                      ).map((opt) => {
                                        const selected = row.method === opt.method;
                                        return (
                                          <button
                                            key={opt.method}
                                            type="button"
                                            onClick={() =>
                                              setFinanceNotebookRows((prev) =>
                                                prev.map((r) =>
                                                  r.id === row.id
                                                    ? {
                                                        ...r,
                                                        method: opt.method,
                                                        isIncome: opt.isIncome,
                                                        needsReview: false,
                                                      }
                                                    : r
                                                )
                                              )
                                            }
                                            className={`min-h-[44px] px-1 rounded-[var(--radius-input)] ds-caption border transition-colors whitespace-nowrap ${
                                              selected
                                                ? 'bg-brand text-on-brand border-brand'
                                                : 'bg-surface text-text-secondary border-border'
                                            }`}
                                          >
                                            {opt.label}
                                          </button>
                                        );
                                      })}
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        setFinanceNotebookRows((prev) =>
                                          prev.filter((r) => r.id !== row.id)
                                        )
                                      }
                                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[var(--radius-button)] flex items-center justify-center text-text-muted hover:text-danger hover:bg-danger-soft shrink-0 transition-colors"
                                      aria-label="Quitar apunte"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <ActionButton
                              variant="primary"
                              size="lg"
                              className="w-full"
                              onClick={handleImportFinanceNotebook}
                            >
                              Guardar {financeNotebookRows.length} movimientos en Finanzas
                            </ActionButton>
                          </div>
                        )}
                      </BottomSheet>
                    )}
                  </div>
                )}

                {/* 5. FIADOS (AGREGAR PERSONAS, ANOTAR FIADO Y REGISTRAR ABONO CON MONTO LIBRE) */}
                {activeScreen === 'fiados' && (
                  <div className="px-4 pb-6 pt-3 space-y-3 relative min-h-full">
                    <ScreenHeader
                      title="Fiados"
                      subtitle={`${fiados.length} personas registradas`}
                      onBack={() =>
                        setActiveScreen(previousScreen === 'fiados' ? 'camera-sale' : previousScreen)
                      }
                      action={
                        <ActionButton
                          variant="primary"
                          size="sm"
                          onClick={() => setShowAddPersonModal(true)}
                        >
                          <UserPlus className="w-4 h-4" />
                          Agregar
                        </ActionButton>
                      }
                    />

                    <SurfaceCard elevated className="flex items-center justify-between gap-3">
                      <div>
                        <span className="ds-caption text-text-secondary block">Total por cobrar</span>
                        <p className="ds-figure-lg text-warning mt-1">
                          {formatMXN(totalFiadoBalance)}
                        </p>
                      </div>
                      <StatusBadge tone="warning" mono>
                        {fiados.filter((p) => p.balance > 0).length} pendientes
                      </StatusBadge>
                    </SurfaceCard>

                    <div className="space-y-3">
                      {fiados.map((person) => (
                        <SurfaceCard key={person.id} className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center ds-caption shrink-0 ${getAvatarToneClass(person.name)}`}
                                aria-hidden="true"
                              >
                                {getPersonInitials(person.name)}
                              </div>
                              <div className="min-w-0">
                                <p className="ds-card-title text-text-primary truncate">{person.name}</p>
                                <p className="ds-caption text-text-secondary mt-0.5 truncate">{person.note}</p>
                              </div>
                            </div>
                            <div className="text-right shrink-0 space-y-1">
                              <span
                                className={`ds-figure-md block ${
                                  person.days >= 15 && person.balance > 0
                                    ? 'text-danger'
                                    : person.balance === 0
                                    ? 'text-success'
                                    : 'text-warning'
                                }`}
                              >
                                {formatMXN(person.balance)}
                              </span>
                              <StatusBadge
                                tone={
                                  person.balance === 0
                                    ? 'success'
                                    : person.days >= 15
                                    ? 'danger'
                                    : 'warning'
                                }
                              >
                                {person.balance === 0
                                  ? 'Al corriente'
                                  : `Hace ${person.days} d${person.days >= 15 ? ' · Vencido' : ''}`}
                              </StatusBadge>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-border grid grid-cols-2 gap-2">
                            <ActionButton
                              variant="secondary"
                              size="sm"
                              onClick={() => handleOpenFiadoAction(person, 'charge')}
                            >
                              + Anotar fiado
                            </ActionButton>
                            <ActionButton
                              variant="secondary"
                              size="sm"
                              disabled={person.balance <= 0}
                              onClick={() => handleOpenFiadoAction(person, 'payment')}
                            >
                              Registrar abono
                            </ActionButton>
                          </div>

                          {person.balance > 0 && (
                            <ActionButton
                              variant="soft"
                              size="sm"
                              className="w-full"
                              onClick={() => {
                                setReminderCopied(false);
                                setReminderPersonId(person.id);
                              }}
                            >
                              <MessageCircle className="w-4 h-4" />
                              Recordar cobro
                            </ActionButton>
                          )}
                        </SurfaceCard>
                      ))}
                    </div>

                    {/* Sheet interno para Anotar Fiado o Registrar Abono con monto libre */}
                    {fiadoActionModal && (() => {
                      const person = fiados.find((p) => p.id === fiadoActionModal.personId);
                      if (!person) return null;
                      const isPayment = fiadoActionModal.mode === 'payment';
                      return (
                        <BottomSheet
                          title={isPayment ? 'Registrar abono' : 'Anotar nuevo fiado'}
                          subtitle={`${person.name} · Saldo: ${formatMXN(person.balance)}`}
                          onClose={() => setFiadoActionModal(null)}
                          closeLabel="Cerrar acción de fiado"
                        >
                          <form onSubmit={handleFiadoActionSubmit} className="space-y-3">
                            <div>
                              <label className="block ds-caption text-text-secondary mb-1">
                                Monto ($)
                              </label>
                              <input
                                type="number"
                                required
                                min="0.5"
                                step="0.5"
                                value={fiadoActionAmount}
                                onChange={(e) => setFiadoActionAmount(e.target.value)}
                                placeholder="0.00"
                                className={FIELD_INPUT_MONO_CLASS}
                              />
                              <div className="flex flex-wrap items-center gap-2 mt-2">
                                {isPayment ? (
                                  <>
                                    {[50, 100, 200].map((amt) => (
                                      <button
                                        key={amt}
                                        type="button"
                                        onClick={() => setFiadoActionAmount(String(amt))}
                                        className="min-h-[44px] px-3.5 rounded-[var(--radius-chip)] bg-surface-muted border border-border text-brand ds-mono-caption hover:bg-brand-soft transition-colors"
                                      >
                                        {formatMXN(amt)}
                                      </button>
                                    ))}
                                    {person.balance > 0 && (
                                      <button
                                        type="button"
                                        onClick={() => setFiadoActionAmount(person.balance.toFixed(2))}
                                        className="min-h-[44px] px-3.5 rounded-[var(--radius-chip)] bg-brand-soft text-brand ds-caption hover:opacity-90 transition-opacity"
                                      >
                                        Liquidar
                                      </button>
                                    )}
                                  </>
                                ) : (
                                  [50, 100, 150, 250].map((amt) => (
                                    <button
                                      key={amt}
                                      type="button"
                                      onClick={() => setFiadoActionAmount(String(amt))}
                                      className="min-h-[44px] px-3.5 rounded-[var(--radius-chip)] bg-surface-muted border border-border text-brand ds-mono-caption hover:bg-brand-soft transition-colors"
                                    >
                                      +{formatMXN(amt)}
                                    </button>
                                  ))
                                )}
                              </div>
                            </div>

                            <div>
                              <label className="block ds-caption text-text-secondary mb-1">
                                Nota breve (opcional)
                              </label>
                              <input
                                type="text"
                                value={fiadoActionNote}
                                onChange={(e) => setFiadoActionNote(e.target.value)}
                                placeholder={isPayment ? 'Ej. Pago en efectivo' : 'Ej. Leche, huevo y pan'}
                                className={FIELD_INPUT_CLASS}
                              />
                            </div>

                            <ActionButton type="submit" variant="primary" size="lg" className="w-full">
                              {isPayment ? 'Confirmar abono y sumar a caja' : 'Guardar fiado en cuenta'}
                            </ActionButton>
                          </form>
                        </BottomSheet>
                      );
                    })()}

                    {/* Sheet interno para Agregar Persona */}
                    {showAddPersonModal && (
                      <BottomSheet
                        title="Nueva persona en fiados"
                        onClose={() => setShowAddPersonModal(false)}
                        closeLabel="Cerrar nueva persona"
                      >
                        <form onSubmit={handleAddPerson} className="space-y-3">
                          <div>
                            <label className="block ds-caption text-text-secondary mb-1">
                              Nombre completo
                            </label>
                            <input
                              type="text"
                              required
                              value={newPersonName}
                              onChange={(e) => setNewPersonName(e.target.value)}
                              placeholder="Ej. Rosa María Chávez"
                              className={FIELD_INPUT_CLASS}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block ds-caption text-text-secondary mb-1">
                                Referencia / Teléfono
                              </label>
                              <input
                                type="text"
                                value={newPersonNote}
                                onChange={(e) => setNewPersonNote(e.target.value)}
                                placeholder="55 1234 5678"
                                className={FIELD_INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className="block ds-caption text-text-secondary mb-1">
                                Límite ($)
                              </label>
                              <input
                                type="text"
                                value={newPersonLimit}
                                onChange={(e) => setNewPersonLimit(e.target.value)}
                                className={FIELD_INPUT_MONO_CLASS}
                              />
                            </div>
                          </div>
                          <ActionButton type="submit" variant="primary" size="lg" className="w-full">
                            Guardar persona
                          </ActionButton>
                        </form>
                      </BottomSheet>
                    )}
                  </div>
                )}
                {/* 6. QR (SOLO QR DE CODI CONFIGURABLE POR EL NEGOCIO) */}
                {activeScreen === 'qr' && (
                  <div className="px-4 pb-6 pt-3 space-y-3 relative min-h-full">
                    <ScreenHeader
                      title="QR · CoDi"
                      subtitle="Muestra tu código CoDi para cobrar"
                      action={
                        <ActionButton
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setDraftCodiLabel(codiStoreLabel);
                            setDraftCodiAccount(codiAccountRef);
                            setShowCodiFormModal(true);
                          }}
                        >
                          <Plus className="w-4 h-4" strokeWidth={1.75} />
                          {hasCodiQr ? 'Cambiar QR' : 'Añadir QR'}
                        </ActionButton>
                      }
                    />

                    {hasCodiQr ? (
                      <div className="space-y-3">
                        {/* Tarjeta principal del QR CoDi del negocio */}
                        <SurfaceCard elevated className="flex flex-col items-center text-center">
                          <div className="w-full flex items-center justify-between pb-3 mb-3 border-b border-border">
                            <span className="ds-card-title text-text-primary">
                              CoDi · Cobro Digital
                            </span>
                            <StatusBadge tone="success">Sin comisión</StatusBadge>
                          </div>

                          {/* Imagen QR subida por el negocio o QR vectorial CoDi (siempre fondo blanco legible) */}
                          <div className="p-3 rounded-[var(--radius-input)] bg-white border border-border">
                            {codiImageUrl ? (
                              <img
                                src={codiImageUrl}
                                alt="Código QR CoDi del negocio"
                                className="w-44 h-44 object-contain rounded-[var(--radius-input)] bg-white"
                              />
                            ) : (
                              <svg
                                width="176"
                                height="176"
                                viewBox="0 0 29 29"
                                className="bg-white p-2 rounded-[var(--radius-input)] text-black"
                                aria-label="Código QR CoDi"
                              >
                                {/* Esquinas de detección QR */}
                                <rect x="1" y="1" width="7" height="7" fill="currentColor" />
                                <rect x="2" y="2" width="5" height="5" fill="white" />
                                <rect x="3" y="3" width="3" height="3" fill="currentColor" />

                                <rect x="21" y="1" width="7" height="7" fill="currentColor" />
                                <rect x="22" y="2" width="5" height="5" fill="white" />
                                <rect x="23" y="3" width="3" height="3" fill="currentColor" />

                                <rect x="1" y="21" width="7" height="7" fill="currentColor" />
                                <rect x="2" y="22" width="5" height="5" fill="white" />
                                <rect x="3" y="23" width="3" height="3" fill="currentColor" />

                                {/* Patrón central CoDi */}
                                <rect x="10" y="2" width="2" height="2" fill="currentColor" />
                                <rect x="14" y="2" width="3" height="2" fill="currentColor" />
                                <rect x="11" y="5" width="2" height="3" fill="currentColor" />
                                <rect x="15" y="6" width="4" height="2" fill="currentColor" />
                                <rect x="2" y="10" width="3" height="2" fill="currentColor" />
                                <rect x="7" y="10" width="3" height="3" fill="currentColor" />
                                <rect x="12" y="11" width="5" height="5" rx="1" fill="currentColor" />
                                <rect x="13" y="12" width="3" height="3" fill="white" />
                                <rect x="19" y="10" width="3" height="2" fill="currentColor" />
                                <rect x="24" y="10" width="3" height="4" fill="currentColor" />
                                <rect x="3" y="14" width="4" height="2" fill="currentColor" />
                                <rect x="9" y="15" width="2" height="4" fill="currentColor" />
                                <rect x="18" y="15" width="3" height="3" fill="currentColor" />
                                <rect x="23" y="16" width="4" height="2" fill="currentColor" />
                                <rect x="2" y="18" width="4" height="2" fill="currentColor" />
                                <rect x="12" y="18" width="4" height="2" fill="currentColor" />
                                <rect x="18" y="20" width="3" height="2" fill="currentColor" />
                                <rect x="24" y="20" width="3" height="3" fill="currentColor" />
                                <rect x="10" y="22" width="3" height="4" fill="currentColor" />
                                <rect x="15" y="23" width="3" height="3" fill="currentColor" />
                                <rect x="20" y="24" width="4" height="3" fill="currentColor" />
                                <rect x="26" y="25" width="2" height="2" fill="currentColor" />
                              </svg>
                            )}
                          </div>

                          <p className="ds-card-title text-text-primary mt-3">{codiStoreLabel}</p>
                          <p className="ds-mono-caption text-text-secondary mt-0.5">{codiAccountRef}</p>
                          {codiChargeAmount && Number(codiChargeAmount) > 0 && (
                            <p className="mt-2 ds-figure-md text-success">
                              Cobro: {formatMXN(Number(codiChargeAmount))}
                            </p>
                          )}

                          <div className="mt-3 pt-3 border-t border-border w-full space-y-2">
                            {confirmRemoveCodi ? (
                              <div className="p-3 rounded-[var(--radius-input)] bg-danger-soft border border-danger/25 space-y-2 text-left">
                                <p className="ds-caption text-danger">
                                  ¿Quitar este QR de CoDi?
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                  <ActionButton
                                    variant="secondary"
                                    onClick={() => setConfirmRemoveCodi(false)}
                                  >
                                    Cancelar
                                  </ActionButton>
                                  <ActionButton
                                    variant="danger"
                                    onClick={() => {
                                      setHasCodiQr(false);
                                      setCodiImageUrl(null);
                                      setCodiPaidMsg(null);
                                      setConfirmRemoveCodi(false);
                                    }}
                                  >
                                    Sí, quitar
                                  </ActionButton>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between gap-2">
                                <label className="flex-1 min-h-[44px] rounded-[var(--radius-button)] bg-surface border border-border text-brand ds-label flex items-center justify-center gap-2 cursor-pointer hover:bg-brand-soft transition-colors">
                                  <Upload className="w-4 h-4" strokeWidth={1.75} />
                                  Subir foto QR
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleCodiImageUpload}
                                    className="hidden"
                                  />
                                </label>
                                <ActionButton
                                  variant="danger"
                                  onClick={() => setConfirmRemoveCodi(true)}
                                >
                                  <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                                  Quitar
                                </ActionButton>
                              </div>
                            )}
                          </div>
                        </SurfaceCard>

                        {/* Registrar venta pagada por CoDi */}
                        <SurfaceCard className="space-y-3">
                          <div className="flex items-end gap-2">
                            <div className="flex-1">
                              <TextField
                                label="Monto de la venta (opcional)"
                                type="number"
                                min="0"
                                step="0.5"
                                mono
                                value={codiChargeAmount}
                                onChange={(e) => {
                                  setCodiPaidMsg(null);
                                  setCodiChargeAmount(e.target.value);
                                }}
                                placeholder="$0.00"
                              />
                            </div>
                            <ActionButton
                              variant="primary"
                              size="lg"
                              onClick={handleRegisterCodiPayment}
                            >
                              Cobro recibido
                            </ActionButton>
                          </div>

                          {codiPaidMsg && (
                            <div className="p-3 rounded-[var(--radius-input)] bg-success-soft border border-success/25 ds-caption text-success flex items-center justify-between gap-2">
                              <span className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                                {codiPaidMsg}
                              </span>
                              <button
                                type="button"
                                onClick={() => setActiveScreen('camera-sale')}
                                className="ds-caption text-brand underline shrink-0 min-h-[44px]"
                              >
                                Ver Finanzas
                              </button>
                            </div>
                          )}
                        </SurfaceCard>
                      </div>
                    ) : (
                      /* Estado vacío en QR (sin mascota per regla PASO 3) */
                      <div className="space-y-3 mt-4">
                        <EmptyState
                          icon={<QrCode className="w-7 h-7" strokeWidth={1.75} />}
                          title="Añade tu QR de CoDi"
                          description="Sube la imagen de tu QR de CoDi o escribe tu cuenta bancaria para mostrarlo al cobrar."
                          actionLabel="Configurar datos de CoDi"
                          onAction={() => setShowCodiFormModal(true)}
                        />
                        <label className="w-full min-h-[52px] rounded-[var(--radius-button)] bg-brand hover:bg-brand-hover text-on-brand ds-label flex items-center justify-center gap-2 cursor-pointer transition-colors">
                          <Upload className="w-4 h-4" strokeWidth={1.75} />
                          Subir imagen QR de CoDi
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleCodiImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    )}

                    {/* Modal para añadir o editar QR de CoDi */}
                    {showCodiFormModal && (
                      <BottomSheet
                        title="Tu QR de CoDi"
                        onClose={() => setShowCodiFormModal(false)}
                        closeLabel="Cerrar configuración CoDi"
                      >
                        <form onSubmit={handleSaveCodiConfig} className="space-y-3">
                          <label className="w-full min-h-[44px] rounded-[var(--radius-button)] border border-dashed border-border bg-surface-muted text-brand ds-label flex items-center justify-center gap-2 cursor-pointer hover:bg-brand-soft transition-colors">
                            <Upload className="w-4 h-4" />
                            Subir imagen de mi QR CoDi
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleCodiImageUpload}
                              className="hidden"
                            />
                          </label>

                          <div>
                            <label className="block ds-caption text-text-secondary mb-1">
                              Nombre en tu cuenta CoDi
                            </label>
                            <input
                              type="text"
                              value={draftCodiLabel}
                              onChange={(e) => setDraftCodiLabel(e.target.value)}
                              placeholder="Abarrotes La Esquina"
                              className={FIELD_INPUT_CLASS}
                            />
                          </div>

                          <div>
                            <label className="block ds-caption text-text-secondary mb-1">
                              Teléfono o CLABE CoDi
                            </label>
                            <input
                              type="text"
                              value={draftCodiAccount}
                              onChange={(e) => setDraftCodiAccount(e.target.value)}
                              placeholder="55 4821 9012 · Banco"
                              className={FIELD_INPUT_MONO_CLASS}
                            />
                          </div>

                          <ActionButton type="submit" variant="primary" size="lg" className="w-full">
                            Guardar QR CoDi
                          </ActionButton>
                        </form>
                      </BottomSheet>
                    )}
                  </div>
                )}

                {/* 7. CALENDARIO (Citas, Recordatorios, Días Festivos y Feriados · Navegación por mes y borrado) */}
                {activeScreen === 'calendar' && (() => {
                  const daysInMonth = new Date(2026, calendarMonthIndex + 1, 0).getDate();
                  const firstDayOffset = (new Date(2026, calendarMonthIndex, 1).getDay() + 6) % 7;
                  const monthEvents = calendarEvents.filter((ev) => ev.month === calendarMonthIndex);
                  const visibleEvents = monthEvents
                    .filter((ev) => (calendarFilter === 'all' ? true : ev.type === calendarFilter))
                    .sort((a, b) => (a.day === selectedDay ? -1 : b.day === selectedDay ? 1 : a.day - b.day));

                  return (
                    <div className="px-4 pb-6 pt-3 space-y-3 relative min-h-full">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <ActionButton
                              variant="icon"
                              disabled={calendarMonthIndex === 0}
                              onClick={() => handleChangeCalendarMonth(-1)}
                              ariaLabel="Mes anterior"
                            >
                              <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
                            </ActionButton>
                            <h3 className="ds-screen-title text-text-primary whitespace-nowrap truncate">
                              {MONTH_NAMES[calendarMonthIndex]} 2026
                            </h3>
                            <ActionButton
                              variant="icon"
                              disabled={calendarMonthIndex === 11}
                              onClick={() => handleChangeCalendarMonth(1)}
                              ariaLabel="Mes siguiente"
                            >
                              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
                            </ActionButton>
                          </div>
                          <p className="ds-caption text-text-secondary mt-0.5">
                            Citas, recordatorios y feriados
                          </p>
                        </div>
                        <ActionButton
                          variant="primary"
                          size="sm"
                          onClick={() => setShowAddEventModal(true)}
                        >
                          <Plus className="w-4 h-4" strokeWidth={1.75} />
                          Evento
                        </ActionButton>
                      </div>

                      {/* Grilla mensual compacta */}
                      <SurfaceCard className="p-3">
                        <div className="grid grid-cols-7 text-center ds-caption text-text-secondary mb-2">
                          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
                            <span key={i}>{d}</span>
                          ))}
                        </div>
                        <div className="grid grid-cols-7 gap-1 text-center">
                          {Array.from({ length: firstDayOffset }).map((_, idx) => (
                            <div key={`empty-${idx}`} className="h-11" />
                          ))}
                          {Array.from({ length: daysInMonth }).map((_, idx) => {
                            const dayNum = idx + 1;
                            const dayEvents = monthEvents.filter((ev) => ev.day === dayNum);
                            const isSelected = selectedDay === dayNum;
                            const isHoliday = dayEvents.some((e) => e.type === 'feriado' || e.type === 'festivo');
                            return (
                              <button
                                key={dayNum}
                                type="button"
                                onClick={() => setSelectedDay(dayNum)}
                                className={`min-h-[44px] w-full rounded-[var(--radius-input)] flex flex-col items-center justify-center relative ds-mono-caption transition-colors ${
                                  isSelected
                                    ? 'bg-brand text-on-brand'
                                    : isHoliday
                                    ? 'bg-warning-soft text-warning'
                                    : 'text-text-primary hover:bg-surface-muted'
                                }`}
                              >
                                <span>{dayNum}</span>
                                {dayEvents.length > 0 && (
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                                      isSelected
                                        ? 'bg-on-brand'
                                        : dayEvents.some((e) => e.type === 'feriado')
                                        ? 'bg-danger'
                                        : dayEvents.some((e) => e.type === 'festivo')
                                        ? 'bg-warning'
                                        : 'bg-info'
                                    }`}
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </SurfaceCard>

                      {/* Filtros por tipo en Chips */}
                      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                        {(
                          [
                            { id: 'all', label: 'Todos' },
                            { id: 'cita', label: 'Citas' },
                            { id: 'recordatorio', label: 'Recordatorios' },
                            { id: 'festivo', label: 'Festivos' },
                            { id: 'feriado', label: 'Feriados' },
                          ] as const
                        ).map((f) => (
                          <Chip
                            key={f.id}
                            active={calendarFilter === f.id}
                            onClick={() => setCalendarFilter(f.id)}
                          >
                            {f.label}
                          </Chip>
                        ))}
                      </div>

                      {/* Agenda del día / mes */}
                      <div className="space-y-3">
                        <p className="ds-caption text-text-secondary px-1">
                          Eventos de {MONTH_NAMES[calendarMonthIndex]} · día{' '}
                          <span className="ds-mono-caption">{selectedDay}</span>
                        </p>
                        {visibleEvents.length === 0 ? (
                          <EmptyState
                            mascotId={!isKeyboardOpen ? selectedMascotId : undefined}
                            title="Sin eventos este mes"
                            description="Anota citas con proveedores, recordatorios de cobro o días festivos."
                            actionLabel="+ Agregar evento"
                            onAction={() => setShowAddEventModal(true)}
                          />
                        ) : (
                          visibleEvents.map((ev) => {
                            const typeLabel =
                              ev.type === 'cita'
                                ? 'Cita'
                                : ev.type === 'recordatorio'
                                ? 'Recordatorio'
                                : ev.type === 'festivo'
                                ? 'Día festivo'
                                : 'Feriado';
                            const badgeTone =
                              ev.type === 'feriado'
                                ? ('danger' as const)
                                : ev.type === 'festivo'
                                ? ('warning' as const)
                                : ('info' as const);
                            const dateTileClass =
                              ev.type === 'feriado'
                                ? 'bg-danger-soft border-danger/25 text-danger'
                                : ev.type === 'festivo'
                                ? 'bg-warning-soft border-warning/25 text-warning'
                                : 'bg-surface-muted border-border text-text-primary';
                            const isConfirming = confirmDeleteEventId === ev.id;
                            return (
                              <SurfaceCard
                                key={ev.id}
                                className={`p-3 space-y-2 ${
                                  ev.day === selectedDay ? 'border-brand/50' : ''
                                }`}
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <div
                                    className={`w-12 h-12 rounded-[var(--radius-input)] border flex flex-col items-center justify-center shrink-0 leading-none ${dateTileClass}`}
                                  >
                                    <span className="ds-mono-label">{ev.day}</span>
                                    <span className="ds-caption uppercase mt-0.5">{MONTH_SHORT[ev.month]}</span>
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <StatusBadge tone={badgeTone}>{typeLabel}</StatusBadge>
                                    <p className="ds-label text-text-primary truncate mt-1">
                                      {ev.title}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <span className="ds-mono-caption text-text-secondary flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
                                      {ev.time || 'Todo el día'}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmDeleteEventId(isConfirming ? null : ev.id)
                                      }
                                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[var(--radius-button)] flex items-center justify-center text-text-muted hover:text-danger hover:bg-danger-soft transition-colors"
                                      aria-label={`Eliminar evento ${ev.title}`}
                                    >
                                      <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                                    </button>
                                  </div>
                                </div>

                                {isConfirming && (
                                  <div className="p-2.5 rounded-[var(--radius-input)] bg-danger-soft border border-danger/25 flex items-center justify-between gap-2">
                                    <span className="ds-caption text-danger">¿Eliminar evento?</span>
                                    <div className="flex items-center gap-2">
                                      <ActionButton
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => setConfirmDeleteEventId(null)}
                                      >
                                        No
                                      </ActionButton>
                                      <ActionButton
                                        variant="danger"
                                        size="sm"
                                        onClick={() => {
                                          handleDeleteCalendarEvent(ev.id);
                                          setConfirmDeleteEventId(null);
                                        }}
                                      >
                                        Eliminar
                                      </ActionButton>
                                    </div>
                                  </div>
                                )}
                              </SurfaceCard>
                            );
                          })
                        )}
                      </div>

                      {/* Modal para agregar cita/recordatorio/festivo/feriado */}
                      {showAddEventModal && (
                        <BottomSheet
                          title={`Nuevo evento · ${selectedDay} de ${MONTH_NAMES[calendarMonthIndex]}`}
                          onClose={() => setShowAddEventModal(false)}
                          closeLabel="Cerrar nuevo evento"
                        >
                          <form onSubmit={handleAddCalendarEvent} className="space-y-3">
                            <div className="grid grid-cols-2 gap-2">
                              {(
                                [
                                  { id: 'cita', label: 'Cita' },
                                  { id: 'recordatorio', label: 'Recordatorio' },
                                  { id: 'festivo', label: 'Día festivo' },
                                  { id: 'feriado', label: 'Feriado' },
                                ] as const
                              ).map((t) => (
                                <button
                                  key={t.id}
                                  type="button"
                                  onClick={() => setNewEventType(t.id)}
                                  className={`min-h-[44px] rounded-[var(--radius-button)] ds-caption border transition-colors ${
                                    newEventType === t.id
                                      ? 'bg-brand text-on-brand border-brand'
                                      : 'bg-surface-muted text-text-secondary border-border hover:text-text-primary'
                                  }`}
                                >
                                  {t.label}
                                </button>
                              ))}
                            </div>

                            <div>
                              <label className="block ds-caption text-text-secondary mb-1">
                                Título del evento
                              </label>
                              <input
                                type="text"
                                required
                                value={newEventTitle}
                                onChange={(e) => setNewEventTitle(e.target.value)}
                                placeholder="Ej. Cita proveedor refrescos"
                                className={FIELD_INPUT_CLASS}
                              />
                            </div>

                            <div>
                              <label className="block ds-caption text-text-secondary mb-1">
                                Hora o nota
                              </label>
                              <input
                                type="text"
                                value={newEventTime}
                                onChange={(e) => setNewEventTime(e.target.value)}
                                placeholder="11:00"
                                className={FIELD_INPUT_MONO_CLASS}
                              />
                            </div>

                            <ActionButton type="submit" variant="primary" size="lg" className="w-full">
                              Guardar en calendario
                            </ActionButton>
                          </form>
                        </BottomSheet>
                      )}
                    </div>
                  );
                })()}

                {/* 8. CONFIGURACIÓN */}
                {activeScreen === 'settings' && (
                  <div className="px-4 pb-6 pt-3 space-y-4">
                    <ScreenHeader
                      title="Configuración"
                      subtitle="Apariencia, mascota y alertas"
                      onBack={() => setActiveScreen(previousScreen)}
                    />

                    {/* PASO 4: Apariencia (Automático | Claro | Oscuro) con descripción */}
                    <SurfaceCard className="space-y-3">
                      <CardHeader
                        icon={<Sun className="w-5 h-5" strokeWidth={1.75} />}
                        title="Apariencia"
                      />

                      <SegmentedControl<ThemePreference>
                        value={themePreference}
                        onChange={setThemePreference}
                        options={[
                          { id: 'auto', label: 'Automático', icon: <Smartphone className="w-4 h-4" strokeWidth={1.75} /> },
                          { id: 'light', label: 'Claro', icon: <Sun className="w-4 h-4" strokeWidth={1.75} /> },
                          { id: 'dark', label: 'Oscuro', icon: <Moon className="w-4 h-4" strokeWidth={1.75} /> },
                        ]}
                      />

                      <div className="space-y-1.5 pt-1">
                        {(
                          [
                            {
                              id: 'auto' as const,
                              title: 'Automático',
                              desc: 'Automático: se adapta al tema de tu celular',
                            },
                            {
                              id: 'light' as const,
                              title: 'Claro',
                              desc: 'Claro: fondo cálido de alta lectura para usar de día',
                            },
                            {
                              id: 'dark' as const,
                              title: 'Oscuro',
                              desc: 'Oscuro: menos brillo y contraste suave para la noche',
                            },
                          ] as const
                        ).map((opt) => {
                          const active = themePreference === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setThemePreference(opt.id)}
                              className={`w-full min-h-[44px] px-3 py-2 rounded-[var(--radius-input)] border text-left flex items-center justify-between gap-2 transition-colors ${
                                active
                                  ? 'bg-brand-soft border-brand/35 text-text-primary'
                                  : 'bg-surface-muted border-border text-text-secondary hover:text-text-primary'
                              }`}
                            >
                              <span className="ds-caption">{opt.desc}</span>
                              {active && <Check className="w-4 h-4 text-brand shrink-0" strokeWidth={1.75} />}
                            </button>
                          );
                        })}
                      </div>
                    </SurfaceCard>

                    {/* Mascota asistente intercambiable */}
                    <SurfaceCard className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="ds-card-title text-text-primary">Mascota asistente de IA</p>
                          <p className="ds-caption text-text-secondary">
                            Elige la mascota de tu tarjeta en Inicio
                          </p>
                        </div>
                        <span className="ds-mono-caption text-text-secondary">
                          {currentMascot.defaultName}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {MASCOT_OPTIONS.map((pet) => {
                          const selected = pet.id === selectedMascotId;
                          return (
                            <button
                              key={pet.id}
                              type="button"
                              onClick={() => setSelectedMascotId(pet.id)}
                              className={`min-h-[76px] p-3 rounded-[var(--radius-input)] border flex flex-col items-center justify-center gap-1.5 transition-colors ${
                                selected
                                  ? 'border-brand bg-brand-soft'
                                  : 'border-border bg-surface-muted hover:bg-brand-soft/40'
                              }`}
                            >
                              <div className={`w-9 h-9 rounded-full flex items-center justify-center ${pet.bgClass}`}>
                                <MascotAvatar mascotId={pet.id} size={28} />
                              </div>
                              <span className="ds-caption text-text-primary">{pet.animal}</span>
                            </button>
                          );
                        })}
                      </div>
                    </SurfaceCard>

                    {/* Perfil de tienda */}
                    <SurfaceCard className="space-y-1">
                      <CardHeader title="Negocio activo" />
                      <div className="divide-y divide-border">
                        <ListRow title="Nombre" value="Abarrotes La Esquina" />
                        <ListRow title="Moneda" value="MXN ($)" />
                        <ListRow title="Límite base fiados" value={formatMXN(500)} />
                      </div>
                    </SurfaceCard>

                    {/* Opciones interactivas */}
                    <SurfaceCard className="p-0 overflow-hidden divide-y divide-border">
                      {[
                        {
                          label: 'Validar libreta antes de guardar',
                          desc: 'Muestra tabla editable al fotografiar cuaderno',
                          enabled: settingAutoOcr,
                          toggle: () => setSettingAutoOcr((v) => !v),
                        },
                        {
                          label: 'Sonido al leer código QR',
                          desc: 'Confirmación auditiva al cobrar o inventariar',
                          enabled: settingSoundScan,
                          toggle: () => setSettingSoundScan((v) => !v),
                        },
                        {
                          label: 'Alertas de stock bajo en Inicio',
                          desc: 'Avisar cuando queden menos de 5 unidades',
                          enabled: settingLowStockAlert,
                          toggle: () => setSettingLowStockAlert((v) => !v),
                        },
                      ].map((opt) => (
                        <div key={opt.label} className="p-4 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="ds-label text-text-primary">{opt.label}</p>
                            <p className="ds-caption text-text-secondary mt-0.5">{opt.desc}</p>
                          </div>
                          <button
                            type="button"
                            onClick={opt.toggle}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-end shrink-0"
                            aria-label={opt.label}
                          >
                            <span
                              className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center ${
                                opt.enabled ? 'bg-brand' : 'bg-border'
                              }`}
                            >
                              <span
                                className={`w-5 h-5 rounded-full transition-transform block ${
                                  opt.enabled ? 'translate-x-5 bg-on-brand' : 'translate-x-0 bg-surface'
                                }`}
                              />
                            </span>
                          </button>
                        </div>
                      ))}
                    </SurfaceCard>

                    {/* Acceso directo a Fiados */}
                    <SurfaceCard className="p-2">
                      <ListRow
                        className="px-2"
                        onClick={() => navigateToScreen('fiados')}
                        title="Padrón de personas fiadas"
                        subtitle={`${fiados.length} clientes registrados`}
                        value={formatMXN(totalFiadoBalance)}
                        valueClassName="text-warning"
                      />
                    </SurfaceCard>
                  </div>
                )}

                {/* VENTANA EMERGENTE DE NOTIFICACIONES DE STOCK (por acabarse o agotados) */}
                {showStockAlertsModal && (
                  <BottomSheet
                    title="Notificaciones de inventario"
                    subtitle="Productos por acabarse o ya agotados"
                    onClose={() => setShowStockAlertsModal(false)}
                    closeLabel="Cerrar notificaciones"
                    footer={
                      <div className="grid grid-cols-2 gap-2">
                        <ActionButton
                          variant="primary"
                          onClick={() => {
                            setShowStockAlertsModal(false);
                            setInvFilter('restock');
                            setActiveScreen('inventory');
                          }}
                        >
                          Lista por surtir ({restockList.length})
                        </ActionButton>
                        <ActionButton
                          variant="secondary"
                          onClick={() => {
                            setShowStockAlertsModal(false);
                            setInvFilter('low');
                            setActiveScreen('inventory');
                          }}
                        >
                          Ver stock bajo
                        </ActionButton>
                      </div>
                    }
                  >
                    <div className="divide-y divide-border">
                      {lowOrEmptyItems.length === 0 ? (
                        <div className="py-8 text-center ds-label text-text-secondary">
                          Todo tu inventario tiene existencia suficiente.
                        </div>
                      ) : (
                        lowOrEmptyItems.map((item) => {
                          const inRestock = restockList.some((r) => r.productId === item.id);
                          return (
                            <div key={item.id} className="py-3 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <p className="ds-label text-text-primary truncate">{item.name}</p>
                                <p
                                  className={`ds-caption mt-0.5 ${
                                    item.stock === 0 ? 'text-danger' : 'text-warning'
                                  }`}
                                >
                                  {item.stock === 0
                                    ? 'Ya se acabó (0 ud)'
                                    : `Por acabarse (${item.stock} ud restantes)`}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <ActionButton
                                  variant="secondary"
                                  size="sm"
                                  disabled={inRestock}
                                  onClick={() => handleAddToRestockList(item, 12)}
                                >
                                  {inRestock ? 'En lista' : '+ Surtir'}
                                </ActionButton>
                                <ActionButton
                                  variant="primary"
                                  size="sm"
                                  onClick={() => handleRestockItem(item.id)}
                                >
                                  +10 ud
                                </ActionButton>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </BottomSheet>
                )}
              </div>

              {/* SHEET: COBRO RÁPIDO EN MOSTRADOR (SIN MASCOTA, BOTÓN PRIMARIO FIJO "Cobrar $X") */}
              {showQuickPosModal && (
                <BottomSheet
                  title="Cobrar venta"
                  subtitle="Suma productos o montos sueltos"
                  onClose={() => setShowQuickPosModal(false)}
                  closeLabel="Cerrar cobro rápido"
                  mutedBody
                  footer={
                    <ActionButton
                      variant="primary"
                      size="lg"
                      className="w-full"
                      disabled={posCart.length === 0}
                      onClick={handleCompletePosSale}
                    >
                      Cobrar {formatMXN(posCartTotal)}
                    </ActionButton>
                  }
                >
                  {/* Total en cifra grande arriba */}
                  <SurfaceCard className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <span className="ds-caption text-text-secondary block">Total a cobrar</span>
                      <p className="ds-figure-lg text-text-primary mt-0.5">
                        {formatMXN(posCartTotal)}
                      </p>
                    </div>
                    <StatusBadge tone="neutral" mono>
                      {posCart.reduce((s, l) => s + l.qty, 0)} art.
                    </StatusBadge>
                  </SurfaceCard>

                  {posSuccessMsg && (
                    <div className="p-3 rounded-[var(--radius-input)] bg-success-soft border border-success/25 ds-caption text-success flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                        {posSuccessMsg}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowQuickPosModal(false);
                          setActiveScreen('camera-sale');
                          setSalesFinanceTab('transactions');
                        }}
                        className="ds-caption text-brand underline shrink-0 min-h-[44px]"
                      >
                        Ver Movimientos
                      </button>
                    </div>
                  )}

                  {/* Selector rápido de productos del inventario */}
                  <SurfaceCard className="p-3 space-y-2">
                    <TextField
                      value={posSearch}
                      onChange={(e) => setPosSearch(e.target.value)}
                      placeholder="Buscar producto para sumar..."
                      leadingIcon={<Search className="w-4 h-4" strokeWidth={1.75} />}
                    />
                    <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto no-scrollbar">
                      {inventoryList
                        .filter((i) => i.name.toLowerCase().includes(posSearch.toLowerCase()))
                        .map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            disabled={item.stock <= 0}
                            onClick={() => handleAddProductToPosCart(item)}
                            className="text-left min-h-[56px] p-2.5 rounded-[var(--radius-input)] border border-border bg-surface-muted hover:border-brand disabled:opacity-40 transition-colors"
                          >
                            <p className="ds-caption text-text-primary truncate">{item.name}</p>
                            <p className="ds-mono-caption text-text-secondary mt-0.5">
                              {formatMXN(item.price)} · {item.stock === 0 ? 'Agotado' : `${item.stock} ud`}
                            </p>
                          </button>
                        ))}
                    </div>
                  </SurfaceCard>

                  {/* Monto suelto / venta a granel */}
                  <SurfaceCard className="p-3 space-y-2">
                    <p className="ds-label text-text-primary">
                      Monto suelto (granel o sin código)
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={posBulkLabel}
                        onChange={(e) => setPosBulkLabel(e.target.value)}
                        placeholder="Ej. Jamón o tortillas"
                        className="flex-1 min-h-[44px] px-3 rounded-[var(--radius-input)] border border-border bg-surface-muted ds-label text-text-primary placeholder:text-text-muted min-w-0 focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none"
                      />
                      <input
                        type="number"
                        min="1"
                        step="0.5"
                        value={posBulkAmount}
                        onChange={(e) => setPosBulkAmount(e.target.value)}
                        placeholder="$"
                        className="w-20 min-h-[44px] px-2.5 rounded-[var(--radius-input)] border border-border bg-surface-muted ds-mono-label text-text-primary focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none"
                      />
                      <ActionButton
                        variant="secondary"
                        size="sm"
                        onClick={() => handleAddBulkToPosCart()}
                        ariaLabel="Sumar monto suelto"
                      >
                        <Plus className="w-4 h-4" strokeWidth={1.75} />
                      </ActionButton>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {[10, 15, 20, 50].map((amt) => (
                        <Chip key={amt} onClick={() => handleAddBulkToPosCart(amt)}>
                          <span className="ds-mono-caption">+{formatMXN(amt)}</span>
                        </Chip>
                      ))}
                    </div>
                  </SurfaceCard>

                  {/* Cuenta actual */}
                  <SurfaceCard className="p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="ds-label text-text-primary">
                        Cuenta (<span className="ds-mono-label">{posCart.reduce((s, l) => s + l.qty, 0)}</span> artículos)
                      </span>
                      {posCart.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setPosCart([])}
                          className="ds-caption text-danger hover:underline min-h-[44px] px-2"
                        >
                          Vaciar
                        </button>
                      )}
                    </div>

                    {posCart.length === 0 ? (
                      <p className="ds-caption text-text-secondary py-2 text-center">
                        Toca un producto o agrega un monto suelto arriba.
                      </p>
                    ) : (
                      <div className="divide-y divide-border">
                        {posCart.map((line) => (
                          <div key={line.id} className="py-2.5 flex items-center justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="ds-label text-text-primary truncate">{line.name}</p>
                              <p className="ds-mono-caption text-text-secondary">
                                {formatMXN(line.price)} c/u
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setPosCart((prev) =>
                                    prev
                                      .map((l) => (l.id === line.id ? { ...l, qty: l.qty - 1 } : l))
                                      .filter((l) => l.qty > 0)
                                  )
                                }
                                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[var(--radius-button)] bg-surface-muted border border-border text-brand flex items-center justify-center"
                                aria-label={`Quitar uno de ${line.name}`}
                              >
                                <Minus className="w-4 h-4" strokeWidth={1.75} />
                              </button>
                              <span className="w-6 text-center ds-mono-label text-text-primary">
                                {line.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setPosCart((prev) =>
                                    prev.map((l) => {
                                      if (l.id !== line.id) return l;
                                      const inv = l.productId
                                        ? inventoryList.find((i) => i.id === l.productId)
                                        : null;
                                      if (inv && l.qty >= inv.stock) return l;
                                      return { ...l, qty: l.qty + 1 };
                                    })
                                  )
                                }
                                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[var(--radius-button)] bg-surface-muted border border-border text-brand flex items-center justify-center"
                                aria-label={`Agregar uno de ${line.name}`}
                              >
                                <Plus className="w-4 h-4" strokeWidth={1.75} />
                              </button>
                              <span className="w-18 text-right ds-mono-label text-text-primary">
                                {formatMXN(line.price * line.qty)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </SurfaceCard>

                  {/* Forma de pago con SegmentedControl y calculadora de cambio */}
                  <SurfaceCard className="p-3 space-y-3">
                    <p className="ds-label text-text-primary">Forma de pago</p>
                    <SegmentedControl
                      value={posPaymentMethod}
                      onChange={setPosPaymentMethod}
                      options={[
                        { id: 'Efectivo', label: 'Efectivo' },
                        { id: 'Transf. / Tarjeta', label: 'Transferencia' },
                        { id: 'Fiado', label: 'Fiado' },
                      ]}
                    />

                    {posPaymentMethod === 'Efectivo' && (
                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="ds-caption text-text-secondary">¿Con cuánto te pagan?</span>
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={posCashReceived}
                            onChange={(e) => setPosCashReceived(e.target.value)}
                            placeholder={formatMXN(0)}
                            className="w-28 min-h-[44px] px-3 rounded-[var(--radius-input)] border border-border bg-surface-muted ds-mono-label text-text-primary text-right focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none"
                          />
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          {[50, 100, 200, 500].map((bill) => (
                            <button
                              key={bill}
                              type="button"
                              onClick={() => setPosCashReceived(String(bill))}
                              className="min-h-[44px] px-3.5 rounded-[var(--radius-chip)] bg-surface-muted border border-border text-brand ds-mono-caption hover:bg-brand-soft transition-colors"
                            >
                              {formatMXN(bill)}
                            </button>
                          ))}
                          {posCartTotal > 0 && (
                            <button
                              type="button"
                              onClick={() => setPosCashReceived(posCartTotal.toFixed(2))}
                              className="min-h-[44px] px-3.5 rounded-[var(--radius-chip)] bg-brand-soft text-brand ds-caption hover:opacity-90 transition-opacity"
                            >
                              Exacto
                            </button>
                          )}
                        </div>

                        {posChangeAmount !== null && (
                          <div
                            className={`p-3 rounded-[var(--radius-input)] ds-label flex items-center justify-between ${
                              posChangeAmount >= 0
                                ? 'bg-success-soft border border-success/25 text-success'
                                : 'bg-warning-soft border border-warning/25 text-warning'
                            }`}
                          >
                            <span>{posChangeAmount >= 0 ? 'Cambio a entregar' : 'Falta por cubrir'}</span>
                            <span className="ds-mono-label">
                              {formatMXN(Math.abs(posChangeAmount))}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {posPaymentMethod === 'Fiado' && (
                      <div className="pt-1">
                        <label className="block ds-caption text-text-secondary mb-1">
                          ¿A quién se le anota el fiado?
                        </label>
                        <select
                          value={posFiadoPersonId}
                          onChange={(e) => setPosFiadoPersonId(e.target.value)}
                          className={FIELD_INPUT_CLASS}
                        >
                          {fiados.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} (Saldo: {formatMXN(p.balance)})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </SurfaceCard>
                </BottomSheet>
              )}

              {/* SHEET: CORTE DE CAJA DEL DÍA EN FINANZAS */}
              {showCashCutModal && (
                <BottomSheet
                  title="Corte de caja del día"
                  subtitle="Compara lo esperado contra el cajón"
                  onClose={() => setShowCashCutModal(false)}
                  closeLabel="Cerrar corte de caja"
                >
                  <form onSubmit={handleSaveCashCut} className="space-y-3">
                    <div className="bg-surface-muted border border-border rounded-[var(--radius-input)] p-3 space-y-2 ds-label">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-text-secondary">Fondo inicial en caja</span>
                        <input
                          type="number"
                          min="0"
                          step="10"
                          value={cashCutOpeningFund}
                          onChange={(e) => setCashCutOpeningFund(e.target.value)}
                          className="w-24 min-h-[44px] px-3 rounded-[var(--radius-input)] border border-border bg-surface text-right ds-mono-label text-text-primary focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center justify-between text-text-secondary">
                        <span>Ventas en efectivo hoy</span>
                        <span className="ds-mono-label text-success">
                          {formatMXN(cashCutSalesToday)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-text-secondary">
                        <span>Abonos recibidos hoy</span>
                        <span className="ds-mono-label text-success">
                          {formatMXN(cashCutAbonosToday)}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-border flex items-center justify-between">
                        <span className="text-text-primary">Efectivo esperado</span>
                        <span className="ds-figure-md text-success">
                          {formatMXN(cashCutExpectedTotal)}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block ds-caption text-text-secondary mb-1">
                        ¿Cuánto dinero contaste en el cajón? ($)
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        step="0.5"
                        value={cashCutCounted}
                        onChange={(e) => setCashCutCounted(e.target.value)}
                        placeholder={cashCutExpectedTotal.toFixed(2)}
                        className={FIELD_INPUT_MONO_CLASS}
                      />
                    </div>

                    {cashCutHasCount && (
                      <div
                        className={`p-3 rounded-[var(--radius-input)] ds-label flex items-center justify-between ${
                          Math.abs(cashCutDiff) <= 0.5
                            ? 'bg-success-soft border border-success/25 text-success'
                            : cashCutDiff > 0
                            ? 'bg-info-soft border border-info/25 text-info'
                            : 'bg-danger-soft border border-danger/25 text-danger'
                        }`}
                      >
                        <span>
                          {Math.abs(cashCutDiff) <= 0.5
                            ? 'La caja cuadró perfecto'
                            : cashCutDiff > 0
                            ? 'Sobra efectivo en caja'
                            : 'Falta efectivo en caja'}
                        </span>
                        <span className="ds-mono-label">
                          {Math.abs(cashCutDiff) <= 0.5
                            ? formatMXN(0)
                            : `${cashCutDiff > 0 ? '+' : '-'}${formatMXN(Math.abs(cashCutDiff))}`}
                        </span>
                      </div>
                    )}

                    <ActionButton type="submit" variant="primary" size="lg" className="w-full">
                      Guardar corte del día
                    </ActionButton>
                  </form>
                </BottomSheet>
              )}

              {/* SHEET: RECORDATORIO CORDIAL DE FIADO */}
              {reminderPersonId && (() => {
                const person = fiados.find((p) => p.id === reminderPersonId);
                if (!person) return null;
                const messageText = `Hola ${person.name}, ¡buen día! Te saludamos de Abarrotes La Esquina. Te recordamos amablemente que tienes un saldo pendiente de ${formatMXN(person.balance)}. ¡Muchas gracias!`;
                return (
                  <BottomSheet
                    title="Recordatorio de cobro"
                    subtitle="Listo para enviar por WhatsApp o mensaje"
                    onClose={() => setReminderPersonId(null)}
                    closeLabel="Cerrar recordatorio"
                  >
                    <div className="bg-surface-muted border border-border rounded-[var(--radius-input)] p-4 ds-label text-text-primary leading-relaxed">
                      {messageText}
                    </div>

                    {reminderCopied && (
                      <div className="p-3 rounded-[var(--radius-input)] bg-success-soft border border-success/25 ds-caption text-success flex items-center gap-2">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>Mensaje copiado al portapapeles</span>
                      </div>
                    )}

                    <ActionButton
                      variant="primary"
                      size="lg"
                      className="w-full"
                      onClick={() => handleCopyReminderText(messageText)}
                    >
                      <Copy className="w-4 h-4" />
                      {reminderCopied ? 'Copiar nuevamente' : 'Copiar mensaje'}
                    </ActionButton>
                  </BottomSheet>
                );
              })()}

              {/* HOJA DE CHAT IA CON LA MASCOTA (Abierta desde MascotSupportCard) */}
              {activeScreen === 'dashboard' && showMascotChat && (
                <BottomSheet
                  title={`${currentMascot.defaultName} · ${currentMascot.animal} asistente`}
                  subtitle="Anota fiados, stock o agenda eventos"
                  onClose={() => setShowMascotChat(false)}
                  closeLabel="Cerrar chat de mascota"
                  mutedBody
                  className="h-[84%]"
                  footer={
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSendMascotChat();
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder={`Pídele algo a ${currentMascot.defaultName}...`}
                        className={`flex-1 ${FIELD_INPUT_CLASS}`}
                      />
                      <ActionButton
                        type="submit"
                        variant="primary"
                        loading={chatLoading}
                        disabled={chatLoading || !chatInput.trim()}
                        ariaLabel="Enviar mensaje"
                      >
                        <Send className="w-4 h-4" strokeWidth={1.75} />
                      </ActionButton>
                    </form>
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${currentMascot.bgClass}`}>
                        <MascotAvatar mascotId={selectedMascotId} size={28} />
                      </div>
                      <span className="ds-caption text-text-secondary">
                        Asistente de tu tienda
                      </span>
                    </div>
                    <ActionButton
                      variant="soft"
                      size="sm"
                      onClick={() => {
                        setShowMascotChat(false);
                        setPreviousScreen('dashboard');
                        setActiveScreen('settings');
                      }}
                    >
                      Cambiar mascota
                    </ActionButton>
                  </div>

                  {/* Sugerencias rápidas */}
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    {[
                      'Anota que la señora Maricarmen me debe 500 pesos',
                      'Agrega 10 leches al inventario',
                      'Agenda cita proveedor el día 29',
                    ].map((prompt) => (
                      <Chip
                        key={prompt}
                        disabled={chatLoading}
                        onClick={() => handleSendMascotChat(prompt)}
                      >
                        {prompt}
                      </Chip>
                    ))}
                  </div>

                  {/* Historial de mensajes */}
                  <div className="space-y-3">
                    {chatMessages.map((msg) =>
                      msg.role === 'error' ? (
                        <ErrorState key={msg.id} message={msg.text} />
                      ) : (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            msg.role === 'user' ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div
                            className={`max-w-[85%] rounded-[var(--radius-card)] px-4 py-3 ds-label leading-relaxed ${
                              msg.role === 'user'
                                ? 'bg-brand text-on-brand rounded-br-sm'
                                : 'bg-surface border border-border text-text-primary rounded-bl-sm shadow-[var(--shadow-e1)]'
                            }`}
                          >
                            <p>{msg.text}</p>
                            {msg.actionSummary && (
                              <div className="mt-2 pt-2 border-t border-border ds-mono-caption text-success flex items-center gap-1.5">
                                <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                                <span>{msg.actionSummary}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    )}
                    {chatLoading && (
                      <div className="flex items-start">
                        <div className="bg-surface border border-border rounded-[var(--radius-card)] rounded-bl-sm px-4 py-3 ds-label text-text-secondary shadow-[var(--shadow-e1)]">
                          {currentMascot.defaultName} está anotando...
                        </div>
                      </div>
                    )}
                  </div>
                </BottomSheet>
              )}

              {/* BARRA INFERIOR: Inicio | Inventario | QR central 56px sobresaliendo 16px | Finanzas | Calendario */}
              <div className="shrink-0 border-t border-border bg-surface px-1 grid grid-cols-5 items-center relative z-20 h-[72px] pb-2">
                {/* 1. Inicio */}
                <button
                  type="button"
                  onClick={() => setActiveScreen('dashboard')}
                  className="flex flex-col items-center justify-center min-h-[44px] gap-0.5"
                >
                  <div
                    className={`flex items-center justify-center transition-colors ${
                      platform === 'android' && activeScreen === 'dashboard'
                        ? 'bg-brand-soft text-brand px-3 py-1 rounded-full'
                        : activeScreen === 'dashboard'
                        ? 'text-brand'
                        : 'text-text-secondary'
                    }`}
                  >
                    <Home className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span
                    className={`ds-caption whitespace-nowrap ${
                      activeScreen === 'dashboard' ? 'text-brand' : 'text-text-secondary'
                    }`}
                  >
                    Inicio
                  </span>
                  {platform === 'ios' && (
                    <span
                      className={`w-1 h-1 rounded-full transition-opacity ${
                        activeScreen === 'dashboard' ? 'bg-brand opacity-100' : 'opacity-0'
                      }`}
                    />
                  )}
                </button>

                {/* 2. Inventario */}
                <button
                  type="button"
                  onClick={() => setActiveScreen('inventory')}
                  className="flex flex-col items-center justify-center min-h-[44px] gap-0.5"
                >
                  <div
                    className={`flex items-center justify-center transition-colors ${
                      platform === 'android' && (activeScreen === 'inventory' || activeScreen === 'add-product')
                        ? 'bg-brand-soft text-brand px-3 py-1 rounded-full'
                        : activeScreen === 'inventory' || activeScreen === 'add-product'
                        ? 'text-brand'
                        : 'text-text-secondary'
                    }`}
                  >
                    <Package className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span
                    className={`ds-caption whitespace-nowrap ${
                      activeScreen === 'inventory' || activeScreen === 'add-product'
                        ? 'text-brand'
                        : 'text-text-secondary'
                    }`}
                  >
                    Inventario
                  </span>
                  {platform === 'ios' && (
                    <span
                      className={`w-1 h-1 rounded-full transition-opacity ${
                        activeScreen === 'inventory' || activeScreen === 'add-product'
                          ? 'bg-brand opacity-100'
                          : 'opacity-0'
                      }`}
                    />
                  )}
                </button>

                {/* 3. QR (botón central circular de 56px sobresaliendo 16px) */}
                <button
                  type="button"
                  onClick={() => setActiveScreen('qr')}
                  className="flex flex-col items-center justify-center min-h-[44px] relative"
                  aria-label="QR CoDi"
                >
                  <div className="-mt-4 w-14 h-14 rounded-full flex items-center justify-center shadow-[var(--shadow-e2)] transition-transform active:scale-95 ring-4 ring-bg bg-brand hover:bg-brand-hover text-on-brand">
                    <QrCode className="w-6 h-6" strokeWidth={1.75} />
                  </div>
                  <span
                    className={`mt-0.5 ds-caption whitespace-nowrap ${
                      activeScreen === 'qr' ? 'text-brand' : 'text-text-secondary'
                    }`}
                  >
                    QR
                  </span>
                </button>

                {/* 4. Finanzas */}
                <button
                  type="button"
                  onClick={() => setActiveScreen('camera-sale')}
                  className="flex flex-col items-center justify-center min-h-[44px] gap-0.5"
                >
                  <div
                    className={`flex items-center justify-center transition-colors ${
                      platform === 'android' && (activeScreen === 'camera-sale' || activeScreen === 'fiados')
                        ? 'bg-brand-soft text-brand px-3 py-1 rounded-full'
                        : activeScreen === 'camera-sale' || activeScreen === 'fiados'
                        ? 'text-brand'
                        : 'text-text-secondary'
                    }`}
                  >
                    <Wallet className="w-5 h-5" />
                  </div>
                  <span
                    className={`ds-caption whitespace-nowrap ${
                      activeScreen === 'camera-sale' || activeScreen === 'fiados'
                        ? 'text-brand'
                        : 'text-text-secondary'
                    }`}
                  >
                    Finanzas
                  </span>
                  {platform === 'ios' && (
                    <span
                      className={`w-1 h-1 rounded-full transition-opacity ${
                        activeScreen === 'camera-sale' || activeScreen === 'fiados'
                          ? 'bg-brand opacity-100'
                          : 'opacity-0'
                      }`}
                    />
                  )}
                </button>

                {/* 5. Calendario */}
                <button
                  type="button"
                  onClick={() => setActiveScreen('calendar')}
                  className="flex flex-col items-center justify-center min-h-[44px] gap-0.5"
                >
                  <div
                    className={`flex items-center justify-center transition-colors ${
                      platform === 'android' && activeScreen === 'calendar'
                        ? 'bg-brand-soft text-brand px-3 py-1 rounded-full'
                        : activeScreen === 'calendar'
                        ? 'text-brand'
                        : 'text-text-secondary'
                    }`}
                  >
                    <Calendar className="w-5 h-5" />
                  </div>
                  <span
                    className={`ds-caption whitespace-nowrap ${
                      activeScreen === 'calendar' ? 'text-brand' : 'text-text-secondary'
                    }`}
                  >
                    Calendario
                  </span>
                  {platform === 'ios' && (
                    <span
                      className={`w-1 h-1 rounded-full transition-opacity ${
                        activeScreen === 'calendar' ? 'bg-brand opacity-100' : 'opacity-0'
                      }`}
                    />
                  )}
                </button>

                {/* Home Indicator iOS */}
                {platform === 'ios' && (
                  <div className="w-28 h-1 bg-text-primary/70 rounded-full absolute bottom-1 left-1/2 -translate-x-1/2" />
                )}
              </div>
            </div>
          </div>
      </div>
    </div>
  );
}
