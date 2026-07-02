import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Plus,
  Search,
  Filter,
  Clock,
  User,
  Mail,
  ExternalLink,
  Check,
  Copy,
  RotateCcw,
  Trash2,
  Edit3,
  Bookmark,
  Sparkles,
  MapPin,
  TrendingUp,
  Library,
  Calendar,
  X,
  Info,
  ChevronRight,
  Send,
  BookMarked
} from 'lucide-react';
import { Book, BorrowLog, DesignTemplate } from './types';
import { INITIAL_BOOKS, CATEGORIES, SHELVES } from './data';

// Helper to get random cover gradient
const COVER_GRADIENTS = [
  'from-blue-600 to-indigo-800',
  'from-emerald-600 to-teal-800',
  'from-amber-600 to-red-800',
  'from-rose-600 to-purple-900',
  'from-sky-500 to-blue-700',
  'from-orange-500 to-amber-800',
  'from-purple-600 to-indigo-900',
  'from-teal-600 to-cyan-800',
  'from-cyan-700 to-blue-900',
  'from-red-500 to-rose-700',
];

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

export default function App() {
  // --- Persistent State ---
  const [books, setBooks] = useState<Book[]>([]);
  const [logs, setLogs] = useState<BorrowLog[]>([]);
  const [template, setTemplate] = useState<DesignTemplate>('editorial');

  // --- UI State ---
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('全部分类');
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'default' | 'title' | 'available' | 'newest'>('default');
  
  // Modals & Drawer state
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [selectedBookForBorrow, setSelectedBookForBorrow] = useState<Book | null>(null);
  
  const [showLogsModal, setShowLogsModal] = useState(false);
  
  // Form States
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    translator: '',
    doubanUrl: '',
    totalCopies: 1,
    availableCopies: 1,
    category: '学术写作',
    shelfLocation: 'A架-上层'
  });

  const [borrowForm, setBorrowForm] = useState({
    borrowerName: '',
    borrowerEmail: '',
    durationDays: '14'
  });

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // --- Load Initial Data ---
  useEffect(() => {
    const savedBooks = localStorage.getItem('mdpi_library_books');
    const savedLogs = localStorage.getItem('mdpi_library_logs');
    const savedTemplate = localStorage.getItem('mdpi_library_template');

    if (savedBooks) {
      setBooks(JSON.parse(savedBooks));
    } else {
      setBooks(INITIAL_BOOKS);
      localStorage.setItem('mdpi_library_books', JSON.stringify(INITIAL_BOOKS));
    }

    if (savedLogs) {
      setLogs(JSON.parse(savedLogs));
    } else {
      // Setup couple of realistic initial borrow history logs
      const initialLogs: BorrowLog[] = [
        {
          id: 'log-1',
          bookId: '4',
          bookTitle: '开放科学与学术出版新格局',
          borrowerName: '夏永知',
          borrowerEmail: 'yongzhi.xia@mdpi.com',
          borrowDate: '2026-06-25',
          dueDate: '2026-07-09',
          status: 'borrowing'
        },
        {
          id: 'log-2',
          bookId: '5',
          bookTitle: '金字塔原理',
          borrowerName: '张伟',
          borrowerEmail: 'wei.zhang@mdpi.com',
          borrowDate: '2026-06-12',
          dueDate: '2026-06-26',
          returnDate: '2026-06-24',
          status: 'returned'
        }
      ];
      setLogs(initialLogs);
      localStorage.setItem('mdpi_library_logs', JSON.stringify(initialLogs));
    }

    if (savedTemplate) {
      setTemplate(savedTemplate as DesignTemplate);
    } else {
      setTemplate('editorial');
    }
  }, []);

  // --- Save triggers ---
  const saveBooksToStorage = (updatedBooks: Book[]) => {
    setBooks(updatedBooks);
    localStorage.setItem('mdpi_library_books', JSON.stringify(updatedBooks));
  };

  const saveLogsToStorage = (updatedLogs: BorrowLog[]) => {
    setLogs(updatedLogs);
    localStorage.setItem('mdpi_library_logs', JSON.stringify(updatedLogs));
  };

  const changeTemplate = (newTemplate: DesignTemplate) => {
    setTemplate(newTemplate);
    localStorage.setItem('mdpi_library_template', newTemplate);
    showToast(`已切换至: ${
      newTemplate === 'editorial' ? '人文雅致 (Editorial Aesthetic)' :
      newTemplate === 'academic' ? '学术经典 (MDPI Blue)' : 
      newTemplate === 'cozy' ? '温馨书香 (Cozy Study)' : '未来极简 (Cyber Tech)'
    }`, 'info');
  };

  // --- Toast helper ---
  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // --- Clipboard helper ---
  const handleCopyEmail = () => {
    navigator.clipboard.writeText('yongzhi.xia@mdpi.com');
    setCopiedEmail(true);
    showToast('管理员邮箱已复制到剪贴板！', 'success');
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  // --- Book CRUD Operations ---
  const handleOpenAddModal = () => {
    setEditingBook(null);
    setBookForm({
      title: '',
      author: '',
      translator: '',
      doubanUrl: '',
      totalCopies: 1,
      availableCopies: 1,
      category: '学术写作',
      shelfLocation: 'A架-上层'
    });
    setShowAddEditModal(true);
  };

  const handleOpenEditModal = (book: Book) => {
    setEditingBook(book);
    setBookForm({
      title: book.title,
      author: book.author,
      translator: book.translator || '',
      doubanUrl: book.doubanUrl || '',
      totalCopies: book.totalCopies,
      availableCopies: book.availableCopies,
      category: book.category,
      shelfLocation: book.shelfLocation
    });
    setShowAddEditModal(true);
  };

  const handleSaveBook = (e: FormEvent) => {
    e.preventDefault();
    if (!bookForm.title.trim() || !bookForm.author.trim()) {
      showToast('请填写完整的书名与作者！', 'error');
      return;
    }

    if (bookForm.availableCopies > bookForm.totalCopies) {
      showToast('可借阅数量不能大于藏书总量！', 'error');
      return;
    }

    if (editingBook) {
      // Edit mode
      const updatedBooks = books.map((b) => {
        if (b.id === editingBook.id) {
          // Adjust available copies based on change in total, but safeguard boundaries
          const diffTotal = bookForm.totalCopies - b.totalCopies;
          let newAvailable = bookForm.availableCopies;
          // If the user didn't manually change available copies, adjust it proportionally
          if (newAvailable === b.availableCopies && diffTotal !== 0) {
            newAvailable = Math.max(0, Math.min(bookForm.totalCopies, b.availableCopies + diffTotal));
          }
          return {
            ...b,
            title: bookForm.title.trim(),
            author: bookForm.author.trim(),
            translator: bookForm.translator.trim() || undefined,
            doubanUrl: bookForm.doubanUrl.trim() || undefined,
            totalCopies: Number(bookForm.totalCopies),
            availableCopies: Number(newAvailable),
            category: bookForm.category,
            shelfLocation: bookForm.shelfLocation,
          };
        }
        return b;
      });
      saveBooksToStorage(updatedBooks);
      showToast(`已成功修改图书《${bookForm.title}》信息！`, 'success');
    } else {
      // Add mode
      const randomGradient = COVER_GRADIENTS[Math.floor(Math.random() * COVER_GRADIENTS.length)];
      const newBook: Book = {
        id: Date.now().toString(),
        title: bookForm.title.trim(),
        author: bookForm.author.trim(),
        translator: bookForm.translator.trim() || undefined,
        doubanUrl: bookForm.doubanUrl.trim() || undefined,
        totalCopies: Number(bookForm.totalCopies),
        availableCopies: Number(bookForm.totalCopies), // initially fully available
        category: bookForm.category,
        shelfLocation: bookForm.shelfLocation,
        coverBg: randomGradient,
        addedDate: new Date().toISOString().split('T')[0]
      };
      saveBooksToStorage([newBook, ...books]);
      showToast(`已成功录入新书《${bookForm.title}》！`, 'success');
    }

    setShowAddEditModal(false);
  };

  const handleDeleteBook = (id: string, title: string) => {
    if (confirm(`确定要下架并删除图书《${title}》吗？`)) {
      const updatedBooks = books.filter((b) => b.id !== id);
      // Clean up borrowing logs as well or flag them? We just filter out the book.
      saveBooksToStorage(updatedBooks);
      showToast(`图书《${title}》已成功下架！`, 'info');
    }
  };

  // --- Borrow & Return Operations ---
  const handleOpenBorrowModal = (book: Book) => {
    if (book.availableCopies <= 0) {
      showToast('该图书目前无剩余可供借阅！', 'error');
      return;
    }
    setSelectedBookForBorrow(book);
    setBorrowForm({
      borrowerName: '',
      borrowerEmail: '',
      durationDays: '14'
    });
    setShowBorrowModal(true);
  };

  const handleConfirmBorrow = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedBookForBorrow) return;
    if (!borrowForm.borrowerName.trim()) {
      showToast('请输入借阅人姓名！', 'error');
      return;
    }
    
    let email = borrowForm.borrowerEmail.trim();
    if (!email) {
      showToast('请输入联系邮箱！', 'error');
      return;
    }
    
    // Auto complete mdpi domain if they just put a simple alias
    if (!email.includes('@')) {
      email = `${email}@mdpi.com`;
    }

    // Process borrow
    const updatedBooks = books.map((b) => {
      if (b.id === selectedBookForBorrow.id) {
        return {
          ...b,
          availableCopies: b.availableCopies - 1
        };
      }
      return b;
    });

    const borrowDateStr = new Date().toISOString().split('T')[0];
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + Number(borrowForm.durationDays));
    const dueDateStr = dueDate.toISOString().split('T')[0];

    const newLog: BorrowLog = {
      id: `log-${Date.now()}`,
      bookId: selectedBookForBorrow.id,
      bookTitle: selectedBookForBorrow.title,
      borrowerName: borrowForm.borrowerName.trim(),
      borrowerEmail: email,
      borrowDate: borrowDateStr,
      dueDate: dueDateStr,
      status: 'borrowing'
    };

    saveBooksToStorage(updatedBooks);
    saveLogsToStorage([newLog, ...logs]);
    
    showToast(`《${selectedBookForBorrow.title}》已成功借出给 ${borrowForm.borrowerName.trim()}！`, 'success');
    setShowBorrowModal(false);
    setSelectedBookForBorrow(null);
  };

  const handleReturnBookDirect = (bookId: string) => {
    // Find active borrowing for this book
    const activeBorrows = logs.filter((l) => l.bookId === bookId && l.status === 'borrowing');
    
    if (activeBorrows.length === 0) {
      showToast('该图书目前没有被借出的记录！', 'error');
      return;
    }

    if (activeBorrows.length === 1) {
      // Just one person borrowed, return directly
      processReturn(activeBorrows[0]);
    } else {
      // Multiple copies are out, open the log history so they can pick whom to return from
      showToast('多人借阅了此书，请在“借阅记录”中点击具体对应的人归还。', 'info');
      setShowLogsModal(true);
    }
  };

  const processReturn = (log: BorrowLog) => {
    // 1. Update book available count
    const updatedBooks = books.map((b) => {
      if (b.id === log.bookId) {
        return {
          ...b,
          availableCopies: Math.min(b.totalCopies, b.availableCopies + 1)
        };
      }
      return b;
    });

    // 2. Update log
    const updatedLogs = logs.map((l) => {
      if (l.id === log.id) {
        return {
          ...l,
          status: 'returned' as const,
          returnDate: new Date().toISOString().split('T')[0]
        };
      }
      return l;
    });

    saveBooksToStorage(updatedBooks);
    saveLogsToStorage(updatedLogs);
    showToast(`图书已成功归还！已登记记录。`, 'success');
  };

  // --- Filtering & Sorting computation ---
  const filteredBooks = books.filter((book) => {
    const matchesSearch = 
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (book.translator && book.translator.toLowerCase().includes(searchQuery.toLowerCase())) ||
      book.shelfLocation.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === '全部分类' || book.category === selectedCategory;
    const matchesAvailability = !showAvailableOnly || book.availableCopies > 0;

    return matchesSearch && matchesCategory && matchesAvailability;
  });

  const sortedBooks = [...filteredBooks].sort((a, b) => {
    if (sortBy === 'title') {
      return a.title.localeCompare(b.title, 'zh');
    }
    if (sortBy === 'available') {
      return b.availableCopies - a.availableCopies;
    }
    if (sortBy === 'newest') {
      return b.addedDate.localeCompare(a.addedDate);
    }
    return 0; // default (manual order in storage)
  });

  // --- Global stats ---
  const totalBookCount = books.reduce((acc, b) => acc + b.totalCopies, 0);
  const totalAvailableCount = books.reduce((acc, b) => acc + b.availableCopies, 0);
  const activeBorrowCount = totalBookCount - totalAvailableCount;

  // --- Styling variables mapped to selected design template ---
  const styles = {
    editorial: {
      bodyBg: 'bg-[#F7F6F2] text-[#1A1A1A] font-sans min-h-screen selection:bg-[#1A1A1A] selection:text-white',
      card: 'bg-white border border-[#D1CEC7] rounded-none overflow-hidden transition-all duration-300 hover:shadow-sm',
      header: 'bg-[#F7F6F2] text-[#1A1A1A] border-b border-[#D1CEC7]',
      brandBadge: 'bg-[#1A1A1A] text-[#F7F6F2] tracking-[0.1em] font-sans text-[9px] uppercase font-bold py-0.5 px-2 rounded-none',
      btnPrimary: 'bg-[#1A1A1A] hover:bg-[#333333] text-white font-bold uppercase tracking-[0.2em] transition-colors rounded-none',
      btnSecondary: 'border border-[#1A1A1A] text-[#1A1A1A] hover:bg-[#FAF9F5] font-bold uppercase tracking-widest text-[9px] transition-colors rounded-none',
      badge: 'bg-[#1A1A1A] text-[#F7F6F2] text-[8px] tracking-widest uppercase py-1 px-2 rounded-none font-sans font-bold',
      badgeShelf: 'text-[10px] font-mono text-[#8A857B] border-none bg-transparent',
      textAccent: 'text-[#1A1A1A]',
      input: 'bg-transparent border-b border-[#1A1A1A] text-[#1A1A1A] pb-1.5 focus:outline-none tracking-widest uppercase rounded-none placeholder-[#8A857B]',
      sidebarCard: 'border border-[#D1CEC7] p-6 bg-white rounded-none flex flex-col justify-between',
      divider: 'border-[#D1CEC7]',
      tagline: 'text-[#8A857B] uppercase tracking-widest text-xs font-medium',
      anniversaryBanner: 'bg-[#FAF9F5] border border-[#D1CEC7] text-[#1A1A1A] font-serif'
    },
    academic: {
      bodyBg: 'bg-slate-50 text-slate-800 hexagon-grid font-sans min-h-screen',
      card: 'bg-white border border-slate-200/80 shadow-sm rounded-xl overflow-hidden transition-all duration-300 hover:shadow-md hover:border-blue-200',
      header: 'bg-gradient-to-r from-blue-900 via-[#0f5ca8] to-indigo-900 text-white shadow-md',
      brandBadge: 'bg-blue-800/80 text-blue-200 border border-blue-700/50',
      btnPrimary: 'bg-[#0f5ca8] hover:bg-blue-800 text-white font-medium shadow-sm active:translate-y-0.5 transition-all',
      btnSecondary: 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80',
      badge: 'bg-blue-50 text-blue-800 border border-blue-100 font-medium',
      badgeShelf: 'bg-indigo-50 text-indigo-800 border border-indigo-100',
      textAccent: 'text-[#0f5ca8]',
      input: 'bg-white border border-slate-300 text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
      sidebarCard: 'bg-gradient-to-br from-white to-blue-50/30 border border-slate-200 shadow-sm rounded-xl p-6',
      divider: 'border-slate-100',
      tagline: 'text-blue-100',
      anniversaryBanner: 'bg-amber-500/10 border border-amber-500/20 text-amber-800'
    },
    cozy: {
      bodyBg: 'bg-[#FCFAF6] text-[#42342A] font-serif min-h-screen',
      card: 'bg-[#FAF6EE] border border-[#EBE2D5] cozy-shadow rounded-2xl overflow-hidden transition-all duration-300 hover:scale-[1.01] hover:border-amber-700/30',
      header: 'bg-[#5c4033] text-[#FDFCF7] shadow-sm',
      brandBadge: 'bg-[#4A3225] text-[#E0CBB8] border border-[#523C2F]',
      btnPrimary: 'bg-[#8C6239] hover:bg-[#734E2B] text-white font-medium cozy-shadow active:translate-y-0.5 transition-all',
      btnSecondary: 'bg-[#FAF6EE] hover:bg-[#EBE2D5] text-[#5C4033] border border-[#D9CEBF]',
      badge: 'bg-[#F2ECE1] text-[#734E2B] border border-[#E2D5C3] font-medium',
      badgeShelf: 'bg-amber-100/50 text-amber-800 border border-amber-200/50',
      textAccent: 'text-[#8C6239]',
      input: 'bg-[#FAF6EE] border border-[#D9CEBF] text-[#42342A] focus:ring-2 focus:ring-amber-600 focus:border-amber-600 font-serif',
      sidebarCard: 'bg-[#FAF6EE] border-2 border-dashed border-[#D9CEBF] rounded-2xl p-6',
      divider: 'border-[#EBE2D5]',
      tagline: 'text-amber-100/80',
      anniversaryBanner: 'bg-orange-100 text-orange-900 border border-orange-200'
    },
    minimalist: {
      bodyBg: 'bg-[#090D16] text-[#E2E8F0] font-mono min-h-screen',
      card: 'bg-[#111827] border border-slate-800 shadow-xl rounded-lg overflow-hidden transition-all duration-300 hover:border-cyan-500/50 hover:-translate-y-0.5',
      header: 'bg-[#111827] text-white border-b border-slate-800',
      brandBadge: 'bg-slate-900 text-slate-400 border border-slate-800',
      btnPrimary: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold active:translate-y-0.5 transition-all rounded-sm',
      btnSecondary: 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-sm',
      badge: 'bg-slate-900 text-cyan-400 border border-cyan-500/20 font-bold',
      badgeShelf: 'bg-slate-900 text-purple-400 border border-purple-500/20',
      textAccent: 'text-cyan-400',
      input: 'bg-slate-950 border border-slate-800 text-slate-100 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 font-mono rounded-sm',
      sidebarCard: 'bg-[#111827] border border-slate-800 rounded-lg p-6',
      divider: 'border-slate-800',
      tagline: 'text-slate-400',
      anniversaryBanner: 'bg-cyan-950/30 border border-cyan-800/30 text-cyan-300'
    }
  }[template];

  return (
    <div id="main-container" className={styles.bodyBg}>
      {/* Toast Containers */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className={`p-4 rounded-lg shadow-lg text-sm max-w-sm pointer-events-auto flex items-center gap-3 border ${
                toast.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                toast.type === 'error' ? 'bg-rose-50 text-rose-800 border-rose-200' :
                'bg-blue-50 text-blue-800 border-blue-200'
              }`}
            >
              {toast.type === 'success' ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <Info className="w-4 h-4 shrink-0" />}
              <span>{toast.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* --- Floating / Persistent Top Design Template Selector Panel --- */}
      <div className="bg-slate-900/95 text-slate-100 text-xs py-2 px-4 flex flex-wrap gap-4 items-center justify-between border-b border-slate-800 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="font-semibold text-slate-300">交互式设计模版预览：</span>
          <span className="text-slate-400 hidden sm:inline">点击即可切换不同风格的设计风格预览</span>
        </div>
        <div className="flex gap-1 bg-slate-800 p-0.5 rounded-md border border-slate-700">
          <button
            onClick={() => changeTemplate('editorial')}
            className={`px-3 py-1 rounded transition-all font-serif cursor-pointer ${
              template === 'editorial' 
                ? 'bg-[#F7F6F2] text-[#1A1A1A] font-medium shadow-sm' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            人文雅致 (Editorial Aesthetic)
          </button>
          <button
            onClick={() => changeTemplate('academic')}
            className={`px-3 py-1 rounded transition-all font-sans cursor-pointer ${
              template === 'academic' 
                ? 'bg-[#0f5ca8] text-white font-medium shadow-sm' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            学术蓝 (Academic Blue)
          </button>
          <button
            onClick={() => changeTemplate('cozy')}
            className={`px-3 py-1 rounded transition-all font-serif cursor-pointer ${
              template === 'cozy' 
                ? 'bg-[#8C6239] text-[#FFFDF9] font-medium shadow-sm' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            温馨木香 (Cozy Study)
          </button>
          <button
            onClick={() => changeTemplate('minimalist')}
            className={`px-3 py-1 rounded transition-all font-mono cursor-pointer ${
              template === 'minimalist' 
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            极客极简 (Cyber Tech)
          </button>
        </div>
      </div>

      {/* --- Main Header / Brand Hero --- */}
      <header className={`relative py-8 md:py-12 ${styles.header} transition-colors duration-300 overflow-hidden`}>
        {/* Wuhan Skyline Silhouette Vector Design */}
        <div className="absolute bottom-0 right-0 h-32 md:h-44 w-full max-w-5xl pointer-events-none select-none text-current opacity-15 z-0 overflow-hidden">
          <svg viewBox="0 0 1000 240" className="w-full h-full" preserveAspectRatio="none">
            <path 
              fill="currentColor"
              d="
                M 0,240 
                L 0,160 L 30,160 L 30,240 
                L 45,240 L 45,130 L 75,130 L 75,240 
                L 90,240 L 90,190 L 120,190 L 120,240 
                
                /* Yellow Crane Tower */
                L 150,240 
                L 150,215 
                L 155,215 
                L 155,190 
                L 150,190 
                Q 160,185 165,190 
                L 165,165 
                L 160,165 
                Q 170,160 175,165 
                L 175,145 
                L 170,145 
                Q 180,140 185,145 
                L 190,145 
                L 200,115 
                L 200,100 
                L 202,100 
                L 202,115 
                L 212,145 
                Q 222,140 232,145 
                L 227,145 
                L 227,165 
                Q 232,160 242,165 
                L 237,165 
                L 237,190 
                Q 242,185 252,190 
                L 247,190 
                L 247,215 
                L 250,215 
                L 250,240 
                
                /* Spacing & Greenland Center */
                L 280,240 
                L 300,240 
                C 315,180 330,100 340,30 
                Q 342,25 344,30 
                C 354,100 369,180 384,240 
                
                /* Modern buildings */
                L 405,240 
                L 405,100 L 435,100 L 435,240 
                L 450,240 
                L 450,150 L 475,150 L 475,240 
                
                /* TV Needle Tower */
                L 515,240 
                L 515,160 L 518,160 L 518,60 L 522,60 L 522,160 L 525,160 L 525,240 
                
                /* Slanted building */
                L 550,240 
                L 550,110 L 600,80 L 600,240 
                
                /* Wuhan Yangtze Bridge starting deck */
                L 620,240 
                L 640,210 
                L 1000,210 
                L 1000,240 
                Z
              "
            />
            {/* Bridge Arches & Pillars under the deck */}
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              d="
                M 640,210 L 1000,210
                M 660,210 Q 680,230 700,210
                M 720,210 Q 740,230 760,210
                M 780,210 Q 800,230 820,210
                M 840,210 Q 860,230 880,210
                M 900,210 Q 920,230 940,210
                M 960,210 Q 980,230 1000,210
              "
            />
            {/* Subtly animated river waves to make it lively and crafted */}
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="4 8"
              className="animate-[pulse_3s_infinite]"
              d="
                M 10,233 C 50,231 100,235 150,233 C 200,231 250,235 300,233 C 350,231 400,235 450,233
                M 480,235 C 530,233 580,237 630,235 C 680,233 730,237 780,235 C 830,233 880,237 930,235
              "
            />
          </svg>
          {/* Left-side soft gradient overlay to guarantee readability of title/tagline */}
          <div className={`absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r pointer-events-none ${
            template === 'editorial' ? 'from-[#F7F6F2] to-transparent' :
            template === 'academic' ? 'from-[#0f5ca8] to-transparent' :
            template === 'cozy' ? 'from-[#5c4033] to-transparent' :
            'from-[#111827] to-transparent'
          }`} />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              {/* Brand Logo & Milestone Accent */}
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <span className={`font-sans font-extrabold text-2xl md:text-3xl tracking-wider ${
                  template === 'editorial' ? 'text-[#1A1A1A]' : 'text-white'
                }`}>
                  MDPI
                </span>
                
                <span className={`text-xs px-2 py-0.5 rounded-none uppercase tracking-wider ${styles.brandBadge}`}>
                  光谷办公室 (Guanggu Office)
                </span>
              </div>

              <h1 className={`tracking-tight mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 ${
                template === 'editorial' ? 'text-[#1A1A1A]' : 'text-white'
              }`}>
                <span className={`text-4xl md:text-6xl font-extrabold tracking-wide ${
                  template === 'editorial' ? 'font-serif italic font-medium' : ''
                }`}>
                  图书角
                </span>
                <span className={`text-lg md:text-2xl font-light tracking-[0.15em] uppercase opacity-70 ${
                  template === 'editorial' ? 'font-serif text-[#8A857B]' : 'font-sans'
                }`}>
                  Book Corner
                </span>
              </h1>
              <p className={`text-sm max-w-2xl ${styles.tagline}`}>
                欢迎光临MDPI光谷办公室图书角<br />让好书流通，让思想碰撞
              </p>
            </div>
          </div>

          {/* Core Mini Metrics Bar */}
          <div className={`grid grid-cols-3 md:grid-cols-4 gap-4 mt-8 md:mt-10 p-4 transition-all duration-300 ${
            template === 'editorial'
              ? 'bg-[#FAF9F5] border border-[#D1CEC7] text-[#1A1A1A]'
              : 'bg-black/25 backdrop-blur-sm rounded-xl border border-white/10 text-white'
          }`}>
            <div>
              <span className={`text-[10px] md:text-xs block uppercase tracking-wider ${
                template === 'editorial' ? 'text-[#8A857B] font-bold' : 'text-slate-300'
              }`}>图书总量 (Total)</span>
              <span className={`text-xl md:text-4xl font-sans mt-1 block ${
                template === 'editorial' ? 'font-serif italic text-3xl md:text-5xl leading-none font-medium' : 'font-bold'
              }`}>
                {totalBookCount} <span className="text-xs font-normal not-italic opacity-70">册</span>
              </span>
            </div>
            <div>
              <span className={`text-[10px] md:text-xs block uppercase tracking-wider ${
                template === 'editorial' ? 'text-[#8A857B] font-bold' : 'text-slate-300'
              }`}>在库可借 (In Stock)</span>
              <span className={`text-xl md:text-4xl font-sans mt-1 block ${
                template === 'editorial' ? 'font-serif italic text-3xl md:text-5xl leading-none font-medium text-[#1A1A1A]' : 'font-bold text-emerald-400'
              }`}>
                {totalAvailableCount} <span className="text-xs font-normal not-italic opacity-70">册</span>
              </span>
            </div>
            <div>
              <span className={`text-[10px] md:text-xs block uppercase tracking-wider ${
                template === 'editorial' ? 'text-[#8A857B] font-bold' : 'text-slate-300'
              }`}>当前借出 (On Loan)</span>
              <span className={`text-xl md:text-4xl font-sans mt-1 block ${
                template === 'editorial' ? 'font-serif italic text-3xl md:text-5xl leading-none font-medium text-[#1A1A1A]' : 'font-bold text-amber-400'
              }`}>
                {activeBorrowCount} <span className="text-xs font-normal not-italic opacity-70">册</span>
              </span>
            </div>
            <div className="hidden md:block">
              <span className={`text-[10px] md:text-xs block uppercase tracking-wider ${
                template === 'editorial' ? 'text-[#8A857B] font-bold' : 'text-slate-300'
              }`}>分类结构 (Categories)</span>
              <span className={`text-xl md:text-4xl font-sans mt-1 block ${
                template === 'editorial' ? 'font-serif italic text-3xl md:text-5xl leading-none font-medium' : 'font-bold'
              }`}>
                {CATEGORIES.length - 1} <span className="text-xs font-normal not-italic opacity-70">门类</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* --- Main Application Layout --- */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* LEFT SIDEBAR: Desktop Guidelines (Grid column span 1) */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Quick Borrowing Guidelines */}
            <div className={`p-6 rounded-xl border ${styles.card}`}>
              <h3 className="font-bold text-sm mb-4 flex items-center gap-2 border-b pb-2">
                <Bookmark className={`w-4 h-4 ${styles.textAccent}`} />
                <span>借阅须知 / Borrowing Guidelines</span>
              </h3>
              
              <div className="space-y-4 text-xs opacity-90 leading-relaxed max-h-[550px] overflow-y-auto pr-1">
                <div>
                  <h4 className="font-bold text-[#1A1A1A] dark:text-white mb-1.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    一、核心宗旨
                  </h4>
                  <ul className="list-none pl-1 space-y-1 text-slate-600 dark:text-slate-300">
                    <li>• <strong>知识共享：</strong>让好书流通，让思想碰撞。</li>
                    <li>• <strong>诚信自律：</strong>借阅、爱护、及时归还，共同维护公共资源。</li>
                    <li>• <strong>高效有序：</strong>通过标准化流程，让大家能快速、便捷地找到和借阅所需书籍。</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-bold text-[#1A1A1A] dark:text-white mb-1.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    二、图书在哪里？
                  </h4>
                  <p className="pl-1 text-slate-600 dark:text-slate-300">
                    • 图书集中存放于3楼办公区展示架内（另有电子图书清单）。
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-[#1A1A1A] dark:text-white mb-1.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    三、如何借阅？
                  </h4>
                  <div className="pl-1 space-y-2.5 text-slate-600 dark:text-slate-300">
                    <div>
                      <p className="font-semibold text-[11px] text-slate-800 dark:text-slate-200">1. Step 1：查找与取书</p>
                      <p className="pl-3 text-[11px]">• 在书架或电子目录中查找您感兴趣的图书。</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[11px] text-slate-800 dark:text-slate-200">2. Step 2：登记借阅</p>
                      <p className="pl-3 text-[11px]">• 联系图书管理员在 《图书借阅登记表》 中进行登记。</p>
                      <p className="pl-3 text-[11px]">• 登记信息包括：借阅日期、书名、借阅人姓名。</p>
                      <p className="pl-3 text-[11px]">• 登记即视为承诺保管并按时归还。</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[11px] text-slate-800 dark:text-slate-200">3. Step 3：开始阅读</p>
                      <p className="pl-3 text-[11px]">• 完成登记后，即可将书带走阅读。</p>
                      <p className="pl-3 text-[11px]">• 建议阅读时使用书签，请勿折页、书写、涂画或污损。</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-[#1A1A1A] dark:text-white mb-1.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    四、借阅规则
                  </h4>
                  <ul className="list-none pl-1 space-y-1 text-slate-600 dark:text-slate-300">
                    <li>1. <strong>借阅数量：</strong>每人每次限借 1本，以便更多同事共享资源。</li>
                    <li>2. <strong>借阅期限：</strong>单次借阅最长为 30天。</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-bold text-[#1A1A1A] dark:text-white mb-1.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    五、重要约定
                  </h4>
                  <ul className="list-none pl-1 space-y-1.5 text-slate-600 dark:text-slate-300">
                    <li>1. <strong>爱护图书：</strong>请小心使用，避免沾湿、撕毁或过度挤压。阅读时建议保持手部清洁。</li>
                    <li>2. <strong>按时归还：</strong>请严格遵守借阅期限。</li>
                    <li>3. <strong>遗失或严重损坏：</strong>若不慎遗失或造成图书无法再阅读的损坏，请主动联系图书管理员，经协商后进行相应赔偿。</li>
                    <li>4. <strong>预约制度：</strong>若想借阅的图书已被借出，您可以联系图书管理员“预约”该书。当前借阅者归还后，将优先通知预约者。</li>
                  </ul>
                </div>
              </div>
              
            </div>
          </div>

          {/* MAIN BOOK CATALOG: Toolbar & Grid (Grid column span 3) */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* FILTER & SEARCH TOOLBAR */}
            <div className={`p-4 md:p-6 rounded-xl border ${styles.card}`}>
              <div className="flex flex-col gap-4">
                
                {/* Search input & Add Book Button */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="搜索书名、作者、译者、书架位置..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`w-full pl-10 pr-4 py-2.5 rounded-lg text-sm outline-none ${styles.input}`}
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery('')}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  
                  <button
                    onClick={handleOpenAddModal}
                    className={`px-4 py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 cursor-pointer ${styles.btnPrimary}`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>录入新图书 (Upload Book)</span>
                  </button>
                </div>

                {/* Categories & Toggles */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  {/* Category Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1.5 rounded-full text-xs transition-all cursor-pointer ${
                          selectedCategory === cat
                            ? (template === 'minimalist' ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900')
                            : `bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 border ${styles.divider}`
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Toggles & Sorters */}
                  <div className="flex flex-wrap items-center gap-4">
                    {/* Available Filter */}
                    <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={showAvailableOnly}
                        onChange={(e) => setShowAvailableOnly(e.target.checked)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                      />
                      <span>仅显示可借阅</span>
                    </label>

                    {/* Sorter */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs opacity-65">排序:</span>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className={`text-xs p-1.5 rounded border ${styles.input} outline-none cursor-pointer`}
                      >
                        <option value="default">默认位置</option>
                        <option value="title">按书名 (A-Z)</option>
                        <option value="available">可借量从多到少</option>
                        <option value="newest">最新上架</option>
                      </select>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* BOOKS GRID */}
            {sortedBooks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                  {sortedBooks.map((book) => {
                    const isFullyAvailable = book.availableCopies === book.totalCopies;
                    const isOut = book.availableCopies === 0;
                    const isPartial = book.availableCopies > 0 && book.availableCopies < book.totalCopies;

                    return (
                      <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.2 }}
                        key={book.id}
                        className={styles.card}
                      >
                        {/* Book Header Visual Cover representation */}
                        <div className={`h-28 p-4 relative flex flex-col justify-between ${
                          template === 'editorial' 
                            ? 'bg-[#FAF9F5] border-b border-[#D1CEC7] text-[#1A1A1A]' 
                            : `bg-gradient-to-br ${book.coverBg} text-white`
                        }`}>
                          <div className="flex items-start justify-between">
                            <span className={`text-[10px] px-2 py-0.5 uppercase tracking-wide ${
                              template === 'editorial'
                                ? 'bg-[#1A1A1A] text-[#F7F6F2] font-sans font-bold rounded-none'
                                : 'bg-black/35 backdrop-blur-xs rounded-md border border-white/10'
                            }`}>
                              {book.category}
                            </span>
                            <span className={`text-[11px] font-mono flex items-center gap-1 ${
                              template === 'editorial' ? 'text-[#8A857B]' : 'opacity-80'
                            }`}>
                              <MapPin className="w-3 h-3" />
                              {book.shelfLocation}
                            </span>
                          </div>

                          <div>
                            <h3 className={`leading-tight line-clamp-2 ${
                              template === 'editorial'
                                ? 'font-serif italic text-base md:text-lg font-bold text-[#1A1A1A]'
                                : 'font-bold text-sm md:text-base drop-shadow-md'
                            }`}>
                              {book.title}
                            </h3>
                          </div>

                          {/* Decorative Pages Effect (right-side margin) */}
                          <div className={`absolute right-0 top-0 h-full w-1.5 ${
                            template === 'editorial'
                              ? 'bg-gradient-to-r from-black/5 via-black/2 to-transparent'
                              : 'bg-gradient-to-r from-black/5 via-white/20 to-white/10'
                          }`} />
                        </div>

                        {/* Book Content details */}
                        <div className="p-4 space-y-4">
                          <div className="space-y-1 text-xs">
                            <p className="font-medium">
                              <span className="opacity-60 text-[11px]">作者：</span>
                              <span className={template === 'editorial' ? 'font-sans text-[#1A1A1A]' : ''}>{book.author}</span>
                            </p>
                            {book.translator && (
                              <p className="opacity-90">
                                <span className="opacity-60 text-[11px]">译者：</span>
                                <span className={template === 'editorial' ? 'italic font-serif text-[13px] text-[#1A1A1A]' : ''}>{book.translator}</span>
                              </p>
                            )}
                            <p className="text-[11px] opacity-55">
                              录入时间: {book.addedDate}
                            </p>
                          </div>

                          {/* Availability Progress Indicator bar */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-center text-xs">
                              <span className="opacity-65">借阅状态 (Availability):</span>
                              <span className={`font-semibold ${
                                isOut 
                                  ? 'text-rose-500' 
                                  : isPartial 
                                    ? (template === 'editorial' ? 'text-amber-800 font-bold' : 'text-amber-500') 
                                    : (template === 'editorial' ? 'text-emerald-800 font-bold' : 'text-emerald-500')
                              }`}>
                                {book.availableCopies} / {book.totalCopies} 可借
                              </span>
                            </div>
                            
                            {/* Inventory status line bar */}
                            <div className={`w-full h-1.5 overflow-hidden ${
                              template === 'editorial' ? 'bg-[#FAF9F5] border border-[#D1CEC7] rounded-none' : 'bg-slate-200/50 dark:bg-slate-800 rounded-full'
                            }`}>
                              <div 
                                className={`h-full transition-all duration-300 ${
                                  isOut 
                                    ? 'bg-rose-500' 
                                    : isPartial 
                                      ? (template === 'editorial' ? 'bg-amber-600' : 'bg-amber-500') 
                                      : (template === 'editorial' ? 'bg-[#1A1A1A]' : 'bg-emerald-500')
                                }`} 
                                style={{ width: `${(book.availableCopies / book.totalCopies) * 100}%` }}
                              />
                            </div>
                          </div>

                          {/* Actions Panel */}
                          <div className={`pt-3 border-t ${styles.divider} flex items-center justify-between gap-2`}>
                            {/* Douban Link */}
                            {book.doubanUrl ? (
                              <a
                                href={book.doubanUrl}
                                target="_blank"
                                rel="noreferrer"
                                className={`text-[11px] flex items-center gap-1 hover:underline cursor-pointer ${
                                  template === 'editorial' ? 'text-[#1A1A1A] font-bold' : 'text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300'
                                }`}
                              >
                                <span>豆瓣</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            ) : (
                              <span className="text-[11px] opacity-40">暂无豆瓣链接</span>
                            )}

                            {/* Standard Borrow / Return action Buttons */}
                            <div className="flex items-center gap-1">
                              {/* Edit details */}
                              <button
                                onClick={() => handleOpenEditModal(book)}
                                title="编辑书籍"
                                className={`p-1.5 text-slate-500 hover:text-slate-800 cursor-pointer transition-colors ${
                                  template === 'editorial' ? 'hover:bg-slate-150 rounded-none' : 'hover:bg-slate-100 rounded'
                                }`}
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              {/* Delete book */}
                              <button
                                onClick={() => handleDeleteBook(book.id, book.title)}
                                title="下架书籍"
                                className={`p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer transition-colors ${
                                  template === 'editorial' ? 'hover:bg-rose-50 rounded-none' : 'hover:bg-rose-50 rounded'
                                }`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>

                              {/* Return direct if borrowed */}
                              {!isFullyAvailable && (
                                <button
                                  onClick={() => handleReturnBookDirect(book.id)}
                                  className={`px-2 py-1 text-xs border cursor-pointer ${styles.btnSecondary}`}
                                  title="登记归还"
                                >
                                  归还
                                </button>
                              )}

                              {/* Borrow action */}
                              <button
                                onClick={() => handleOpenBorrowModal(book)}
                                disabled={isOut}
                                className={`px-3 py-1 text-xs cursor-pointer transition-opacity ${
                                  isOut 
                                    ? (template === 'editorial' 
                                        ? 'opacity-40 cursor-not-allowed bg-slate-200 text-slate-500 rounded-none' 
                                        : 'opacity-40 cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-600 rounded') 
                                    : styles.btnPrimary
                                }`}
                              >
                                借阅
                              </button>
                            </div>
                          </div>

                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            ) : (
              // Empty Search / Filter state
              <div className={`p-12 text-center rounded-xl border ${styles.card}`}>
                <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-4 opacity-50" />
                <h3 className="font-bold text-lg mb-1">未搜寻到匹配图书</h3>
                <p className="text-sm opacity-60 max-w-md mx-auto mb-6">
                  没有找到符合您的筛选或搜索条件的图书。请尝试清除搜索框、更改选中的分类，或者录入一本新书！
                </p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('全部分类');
                      setShowAvailableOnly(false);
                    }}
                    className={`px-4 py-2 text-xs rounded-lg cursor-pointer ${styles.btnSecondary}`}
                  >
                    重置所有筛选
                  </button>
                  <button
                    onClick={handleOpenAddModal}
                    className={`px-4 py-2 text-xs rounded-lg cursor-pointer ${styles.btnPrimary}`}
                  >
                    直接录入新书
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Yongzhi Xia Admin Contact Card at the bottom */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
          <div className={`max-w-xl mx-auto p-6 ${styles.sidebarCard || styles.card}`}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2.5 rounded-lg bg-blue-500/10 ${styles.textAccent}`}>
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base">图书角管理员</h3>
                <p className="text-xs opacity-75">Book Corner Coordinator</p>
              </div>
            </div>

            <div className={`space-y-4 pt-3 border-t ${styles.divider}`}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-wider block opacity-65 mb-1">姓名 (Name)</label>
                  <p className="font-semibold text-sm">Yongzhi Xia (夏永知)</p>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[10px] uppercase tracking-wider block opacity-65 mb-1">管理员邮箱 (Email)</label>
                  <div className="flex items-center justify-between gap-1 p-2 rounded-lg bg-black/5 dark:bg-white/5 border border-slate-200/50 dark:border-slate-800/50">
                    <span className="text-xs font-sans select-all truncate">{`yongzhi.xia@mdpi.com`}</span>
                    <button
                      onClick={handleCopyEmail}
                      title="复制邮箱"
                      className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded cursor-pointer transition-colors"
                    >
                      {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 opacity-60" />}
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-wider block opacity-65 mb-1">办公区域 (Location)</label>
                <div className="flex items-center gap-1.5 text-xs">
                  <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  <span>光谷办公室2F-4（烽火科技大厦）</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </main>

      {/* --- ADD / EDIT BOOK MODAL --- */}
      {showAddEditModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={`w-full max-w-lg p-6 rounded-xl border shadow-2xl relative ${styles.card} max-h-[90vh] overflow-y-auto`}
          >
            <button
              onClick={() => setShowAddEditModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Plus className={`w-5 h-5 ${styles.textAccent}`} />
              <span>{editingBook ? '修改图书信息 (Edit Book)' : '录入新图书 (Upload Book)'}</span>
            </h2>

            <form onSubmit={handleSaveBook} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">
                  书名 (Book Title) *
                </label>
                <input
                  type="text"
                  required
                  value={bookForm.title}
                  onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                  placeholder="请输入中文或英文书名"
                  className={`w-full p-2 text-sm rounded border outline-none ${styles.input}`}
                />
              </div>

              {/* Author & Translator */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1 opacity-80">
                    作者 (Author) *
                  </label>
                  <input
                    type="text"
                    required
                    value={bookForm.author}
                    onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                    placeholder="原作者"
                    className={`w-full p-2 text-sm rounded border outline-none ${styles.input}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 opacity-80">
                    译者 (Translator)
                  </label>
                  <input
                    type="text"
                    value={bookForm.translator}
                    onChange={(e) => setBookForm({ ...bookForm, translator: e.target.value })}
                    placeholder="选填（若有）"
                    className={`w-full p-2 text-sm rounded border outline-none ${styles.input}`}
                  />
                </div>
              </div>

              {/* Douban URL */}
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">
                  豆瓣链接 (Douban URL Link)
                </label>
                <input
                  type="url"
                  value={bookForm.doubanUrl}
                  onChange={(e) => setBookForm({ ...bookForm, doubanUrl: e.target.value })}
                  placeholder="可贴入豆瓣读书页面URL方便同事了解详情"
                  className={`w-full p-2 text-sm rounded border outline-none ${styles.input}`}
                />
              </div>

              {/* Category & Shelf Location */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1 opacity-80">
                    图书分类 (Category)
                  </label>
                  <select
                    value={bookForm.category}
                    onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
                    className={`w-full p-2 text-sm rounded border outline-none cursor-pointer ${styles.input}`}
                  >
                    {CATEGORIES.filter(c => c !== '全部分类').map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 opacity-80">
                    书架位置 (Shelf Location)
                  </label>
                  <select
                    value={bookForm.shelfLocation}
                    onChange={(e) => setBookForm({ ...bookForm, shelfLocation: e.target.value })}
                    className={`w-full p-2 text-sm rounded border outline-none cursor-pointer ${styles.input}`}
                  >
                    {SHELVES.map((shelf) => (
                      <option key={shelf} value={shelf}>{shelf}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Copy counts */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1 opacity-80">
                    馆藏总册数 (Total Copies) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={bookForm.totalCopies}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setBookForm({ 
                        ...bookForm, 
                        totalCopies: val,
                        // If available is not set yet or is currently same as total, keep synchronized
                        availableCopies: editingBook ? Math.min(val, bookForm.availableCopies) : val 
                      });
                    }}
                    className={`w-full p-2 text-sm rounded border outline-none ${styles.input}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 opacity-80">
                    当前可借阅数 (Available) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={bookForm.totalCopies}
                    required
                    value={bookForm.availableCopies}
                    onChange={(e) => setBookForm({ ...bookForm, availableCopies: Number(e.target.value) })}
                    className={`w-full p-2 text-sm rounded border outline-none ${styles.input}`}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex justify-end gap-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddEditModal(false)}
                  className={`px-4 py-2 text-xs rounded-lg cursor-pointer ${styles.btnSecondary}`}
                >
                  取消
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-xs rounded-lg cursor-pointer ${styles.btnPrimary}`}
                >
                  {editingBook ? '确认修改' : '确认录入'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* --- BORROW BOOK MODAL --- */}
      {showBorrowModal && selectedBookForBorrow && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={`w-full max-w-md p-6 rounded-xl border shadow-2xl relative ${styles.card}`}
          >
            <button
              onClick={() => setShowBorrowModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
              <BookOpen className={`w-5 h-5 ${styles.textAccent}`} />
              <span>办理借阅手续 (Borrow Book)</span>
            </h2>
            <p className="text-xs opacity-70 mb-4">
              登记借书单。借阅人信息将保存在系统日志中方便管理员维护。
            </p>

            <div className={`p-3 rounded-lg bg-black/5 dark:bg-white/5 border ${styles.divider} mb-4`}>
              <h4 className="text-xs font-bold opacity-60 uppercase mb-1">正在借阅：</h4>
              <p className="font-bold text-sm text-[#0f5ca8] dark:text-cyan-400">{selectedBookForBorrow.title}</p>
              <p className="text-[11px] opacity-75 mt-0.5">作者: {selectedBookForBorrow.author} · 货架: {selectedBookForBorrow.shelfLocation}</p>
            </div>

            <form onSubmit={handleConfirmBorrow} className="space-y-4">
              {/* Borrower Name */}
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">
                  借阅人姓名 (Name) *
                </label>
                <input
                  type="text"
                  required
                  value={borrowForm.borrowerName}
                  onChange={(e) => setBorrowForm({ ...borrowForm, borrowerName: e.target.value })}
                  placeholder="例如: 夏永知 / 张伟"
                  className={`w-full p-2 text-sm rounded border outline-none ${styles.input}`}
                />
              </div>

              {/* Borrower Email */}
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">
                  联系邮箱 (Email) *
                </label>
                <div className="flex flex-col gap-1.5">
                  <input
                    type="text"
                    required
                    value={borrowForm.borrowerEmail}
                    onChange={(e) => setBorrowForm({ ...borrowForm, borrowerEmail: e.target.value })}
                    placeholder="yongzhi.xia@mdpi.com 或直接输入 alias"
                    className={`w-full p-2 text-sm rounded border outline-none ${styles.input}`}
                  />
                  
                  {/* Auto suffix suggestion helper */}
                  {borrowForm.borrowerEmail && !borrowForm.borrowerEmail.includes('@') && (
                    <button
                      type="button"
                      onClick={() => setBorrowForm({ 
                        ...borrowForm, 
                        borrowerEmail: `${borrowForm.borrowerEmail}@mdpi.com` 
                      })}
                      className="self-start text-[10px] text-blue-600 hover:text-blue-800 dark:text-cyan-400 font-sans cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-2.5 h-2.5" />
                      <span>自动补全为 @mdpi.com</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Duration selection */}
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">
                  预估借阅期限 (Duration)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: '7 天', val: '7' },
                    { label: '14 天 (推荐)', val: '14' },
                    { label: '30 天', val: '30' }
                  ].map((dur) => (
                    <button
                      key={dur.val}
                      type="button"
                      onClick={() => setBorrowForm({ ...borrowForm, durationDays: dur.val })}
                      className={`p-2 text-xs border rounded transition-colors text-center cursor-pointer ${
                        borrowForm.durationDays === dur.val
                          ? 'bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 border-transparent font-semibold'
                          : `bg-transparent text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800`
                      }`}
                    >
                      {dur.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex justify-end gap-3 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setShowBorrowModal(false);
                    setSelectedBookForBorrow(null);
                  }}
                  className={`px-4 py-2 text-xs rounded-lg cursor-pointer ${styles.btnSecondary}`}
                >
                  取消
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-xs rounded-lg cursor-pointer ${styles.btnPrimary}`}
                >
                  确认借阅
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* --- ALL LOGS HISTORY MODAL --- */}
      {showLogsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={`w-full max-w-3xl p-6 rounded-xl border shadow-2xl relative ${styles.card} max-h-[85vh] overflow-y-auto`}
          >
            <button
              onClick={() => setShowLogsModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold mb-1 flex items-center gap-2">
              <Clock className={`w-5 h-5 ${styles.textAccent}`} />
              <span>武汉图书角借阅日志 (Borrowing Records)</span>
            </h2>
            <p className="text-xs opacity-65 mb-6">
              记录每本图书的流转日志，包含当前租借情况和历史已归还数据。
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className={`border-b ${styles.divider} opacity-70`}>
                    <th className="py-2.5 px-2 font-semibold">书名</th>
                    <th className="py-2.5 px-2 font-semibold">借阅人</th>
                    <th className="py-2.5 px-2 font-semibold">邮箱</th>
                    <th className="py-2.5 px-2 font-semibold">借书日期</th>
                    <th className="py-2.5 px-2 font-semibold">预计归还</th>
                    <th className="py-2.5 px-2 font-semibold text-center">状态</th>
                    <th className="py-2.5 px-2 font-semibold text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                  {logs.length > 0 ? (
                    logs.map((log) => {
                      const isBorrowing = log.status === 'borrowing';
                      return (
                        <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                          <td className="py-3 px-2 font-bold max-w-[150px] truncate" title={log.bookTitle}>
                            {log.bookTitle}
                          </td>
                          <td className="py-3 px-2">{log.borrowerName}</td>
                          <td className="py-3 px-2 font-sans opacity-70">{log.borrowerEmail}</td>
                          <td className="py-3 px-2 font-sans opacity-75">{log.borrowDate}</td>
                          <td className="py-3 px-2 font-sans opacity-75">{log.dueDate}</td>
                          <td className="py-3 px-2 text-center">
                            {isBorrowing ? (
                              <span className="bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 px-2 py-0.5 rounded-full text-[10px] font-semibold border border-amber-200/50">
                                借阅中
                              </span>
                            ) : (
                              <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 rounded-full text-[10px] font-semibold border border-emerald-200/50" title={`归还日期: ${log.returnDate}`}>
                                已归还
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-2 text-right">
                            {isBorrowing ? (
                              <button
                                onClick={() => {
                                  processReturn(log);
                                }}
                                className="text-xs text-blue-600 dark:text-cyan-400 font-bold hover:underline cursor-pointer"
                              >
                                归还书籍
                              </button>
                            ) : (
                              <span className="text-[10px] opacity-40">已完结</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-8 text-center opacity-40">
                        暂无任何借阅日志
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-6 pt-4 border-t flex justify-end">
              <button
                onClick={() => setShowLogsModal(false)}
                className={`px-4 py-2 text-xs rounded-lg cursor-pointer ${styles.btnPrimary}`}
              >
                关闭
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* --- Footer Accent --- */}
      <footer className="py-8 border-t border-slate-200/80 dark:border-slate-800/80 mt-12 text-center text-xs opacity-60 font-sans">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>© 2026 MDPI Wuhan Guanggu Office. All Rights Reserved.</p>
          <p>
            由 AI Studio 协助构建 · 欢迎借阅 · 联系管理员夏永知: <a href="mailto:yongzhi.xia@mdpi.com" className="underline hover:opacity-85 font-semibold">yongzhi.xia@mdpi.com</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
