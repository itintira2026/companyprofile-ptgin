<script lang="ts">
	import {
		AlertCircle,
		ArrowLeft,
		Bike,
		Box,
		Calendar,
		Camera,
		Car,
		Check,
		CheckCircle2,
		ChevronRight,
		Clock,
		Gamepad2,
		HandCoins,
		HelpCircle,
		Info,
		Laptop,
		Loader2,
		MapPin,
		MessageCircle,
		Navigation,
		Plus,
		Receipt,
		RefreshCw,
		Search,
		ShieldAlert,
		Smartphone,
		Store,
		Tv,
		Watch,
		X
	} from '@lucide/svelte';
	import { onMount } from 'svelte';
	import { cubicOut } from 'svelte/easing';
	import { fade, fly, scale } from 'svelte/transition';
	import type { PageProps } from './$types';
	import type { SimCategory, SimProduct, SimReferenceItem } from './+page.server';
	import { branches as staticBranches } from '#lib/data/branches.js';
	import SeoHead from '#lib/components/ui/SeoHead.svelte';
	import { formatCurrencyIdr } from '#lib/utils/format.js';
	import { buildBreadcrumbJsonLd } from '#lib/utils/seo.js';

	interface AppraisalResult {
		min_estimate: number;
		max_estimate: number;
		appraised_value: number;
		loan_amount: number;
		cash_received: number;
		admin_fee: number;
		initial_fee: number;
		initial_fee_formatted?: string;
		cash_received_formatted?: string;
		product_name?: string;
		tenor_days?: number;
		grade?: string;
	}

	interface SimBranch {
		id: number;
		name: string;
		address?: string | null;
		phone?: string | null;
		image_url?: string | null;
		latitude?: number | string | null;
		longitude?: number | string | null;
		distance?: number;
		distance_formatted?: string;
	}

	interface BookingResult {
		request_code?: string;
		collateral_name?: string;
		requested_loan_amount_formatted?: string;
		visit_date_formatted?: string;
		visit_time_slot?: string;
		preferred_branch_id?: number;
		branch?: SimBranch;
		token?: string;
	}

	const TIME_SLOTS = [
		'09:00 - 12:00 (Pagi)',
		'13:00 - 15:00 (Siang)',
		'15:00 - 17:00 (Sore)'
	] as const;

	let { data }: PageProps = $props();

	// Stepper state: 1 = Pilih Barang, 2 = Estimasi & Produk, 3 = Booking Cabang
	let currentStep = $state<1 | 2 | 3>(1);

	// Catalog & Master Data (seeded from SSR load, refreshed via proxy API)
	let categories = $state<SimCategory[]>([]);
	let products = $state<SimProduct[]>([]);
	let items = $state<SimReferenceItem[]>([]);
	let selectedCategoryId = $state<number | null>(null);
	let searchQuery = $state('');
	let isLoadingItems = $state(false);
	let catalogError = $state('');

	// Selected Item & Appraisal State
	let selectedItem = $state<SimReferenceItem | null>(null);
	let selectedItemName = $state('');
	let selectedItemCategoryId = $state<number | null>(null);
	let selectedItemCategoryName = $state('');
	let selectedItemBasePrice = $state(0);
	let selectedProductId = $state<number | null>(null);

	let requestedLoanAmount = $state<number | null>(null);
	let requestedLoanAmountInput = $state('');
	let isCalculating = $state(false);
	let appraisalError = $state('');
	let appraisal = $state<AppraisalResult>({
		min_estimate: 0,
		max_estimate: 0,
		appraised_value: 0,
		loan_amount: 0,
		cash_received: 0,
		admin_fee: 0,
		initial_fee: 0,
		product_name: '',
		tenor_days: 30
	});

	// Custom Item, Guide & Branch Popup Modals
	let showCustomModal = $state(false);
	let showGuideModal = $state(false);
	let showBranchPopup = $state(false);
	let customCategoryId = $state<number | ''>('');
	let customName = $state('');
	let customBasePrice = $state('');
	let customError = $state('');

	// Step 3: Booking State
	let branches = $state<SimBranch[]>([]);
	let isLoadingBranches = $state(false);
	let userLocation = $state<{ latitude: number; longitude: number } | null>(null);
	let visitOption = $state<'today' | 'tomorrow' | 'custom'>('today');
	let bookingName = $state('');
	let bookingPhone = $state('');
	let bookingEmail = $state('');
	let bookingBranchId = $state<number | ''>('');
	let bookingVisitDate = $state('');
	let bookingVisitTimeSlot = $state<string>(TIME_SLOTS[0]);
	let bookingNotes = $state('');
	let bookingAgreeTerms = $state(true);
	let photoFiles = $state<File[]>([]);
	let photoPreviews = $state<string[]>([]);
	let cameraOpen = $state(false);
	let cameraLoading = $state(false);
	let cameraError = $state('');
	let facingMode = $state<'environment' | 'user'>('environment');
	let videoEl = $state<HTMLVideoElement | null>(null);
	let mediaStream: MediaStream | null = null;

	// Client-side API caches to avoid redundant upstream requests
	const itemsCache = new Map<string, SimReferenceItem[]>();
	const calculateCache = new Map<string, AppraisalResult>();
	let branchesFetchKey = '';
	let branchesInFlight: Promise<void> | null = null;
	let isSubmittingBooking = $state(false);
	let bookingError = $state('');
	let isSuccess = $state(false);
	let bookingResult = $state<BookingResult | null>(null);

	let searchDebounceTimer: ReturnType<typeof setTimeout> | undefined;
	let calculateDebounceTimer: ReturnType<typeof setTimeout> | undefined;
	let calculateAbortController: AbortController | null = null;

	function getTodayDate(): string {
		const d = new Date();
		const year = d.getFullYear();
		const month = String(d.getMonth() + 1).padStart(2, '0');
		const day = String(d.getDate()).padStart(2, '0');
		return `${year}-${month}-${day}`;
	}

	function getTomorrowDate(): string {
		const d = new Date(Date.now() + 86_400_000);
		const year = d.getFullYear();
		const month = String(d.getMonth() + 1).padStart(2, '0');
		const day = String(d.getDate()).padStart(2, '0');
		return `${year}-${month}-${day}`;
	}

	function formatNumberId(num: number): string {
		return Math.round(num || 0).toLocaleString('id-ID');
	}

	function formatDateShort(dateStr: string): string {
		if (!dateStr) return '';
		const [, m, d] = dateStr.split('-');
		const months = [
			'Jan',
			'Feb',
			'Mar',
			'Apr',
			'Mei',
			'Jun',
			'Jul',
			'Agu',
			'Sep',
			'Okt',
			'Nov',
			'Des'
		];
		return `${parseInt(d, 10)} ${months[parseInt(m, 10) - 1] ?? ''}`;
	}

	function prevStep() {
		if (currentStep > 1 && !isSuccess) {
			stopCamera();
			currentStep = currentStep === 3 ? 2 : 1;
			window.scrollTo({ top: 0, behavior: 'smooth' });
		}
	}

	function getVisitDateDisplay(dateStr: string): string {
		if (!dateStr) return '';
		const [y, m, d] = dateStr.split('-');
		if (!y || !m || !d) return dateStr;
		const dateObj = new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10));
		const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
		const months = [
			'Januari',
			'Februari',
			'Maret',
			'April',
			'Mei',
			'Juni',
			'Juli',
			'Agustus',
			'September',
			'Oktober',
			'November',
			'Desember'
		];
		const fullDate = `${days[dateObj.getDay()]}, ${parseInt(d, 10)} ${months[parseInt(m, 10) - 1]} ${y}`;
		if (dateStr === getTodayDate()) return `Hari Ini (${fullDate})`;
		if (dateStr === getTomorrowDate()) return `Besok (${fullDate})`;
		return fullDate;
	}

	function setVisitOption(option: 'today' | 'tomorrow' | 'custom') {
		visitOption = option;
		if (option === 'today') {
			bookingVisitDate = getTodayDate();
		} else if (option === 'tomorrow') {
			bookingVisitDate = getTomorrowDate();
		} else if (!bookingVisitDate) {
			bookingVisitDate = getTodayDate();
		}
	}

	function resolveIconName(icon?: string | null, categoryName?: string): string {
		if (icon) return icon.toLowerCase();
		const name = (categoryName ?? '').toUpperCase();
		if (name.includes('HP') || name.includes('TABLET')) return 'smartphone';
		if (name.includes('LAPTOP')) return 'laptop';
		if (name.includes('KAMERA')) return 'camera';
		if (name.includes('PS') || name.includes('GAME')) return 'gamepad';
		if (name.includes('TV')) return 'tv';
		if (name.includes('SEPEDA')) return 'bike';
		if (name.includes('JAM')) return 'watch';
		if (name.includes('MOBIL') || name.includes('MOTOR') || name.includes('KENDARAAN'))
			return 'car';
		return 'box';
	}

	onMount(() => {
		categories = data.initialCategories;
		products = data.initialProducts;
		items = data.initialItems;
		if (data.initialItems.length > 0) {
			itemsCache.set('all|', data.initialItems);
		}
		bookingVisitDate = getTodayDate();

		if (products.length > 0) {
			selectedProductId = products[0].id;
		}
		if (categories.length > 0) {
			customCategoryId = categories[0].id;
		}

		// Apply optional ?kategori= query from homepage/services links
		if (data.requestedKategori && categories.length > 0) {
			const keyword =
				data.requestedKategori === 'kendaraan'
					? ['KENDARAAN', 'MOTOR', 'MOBIL']
					: data.requestedKategori === 'elektronik'
						? ['HP', 'LAPTOP', 'ELEKTRONIK']
						: [data.requestedKategori.toUpperCase()];
			const matched = categories.find((c) =>
				keyword.some((kw) => c.name.toUpperCase().includes(kw))
			);
			if (matched) {
				selectedCategoryId = matched.id;
				void fetchItems();
			}
		}

		// Fallback client fetch if SSR failed/timed out
		if (categories.length === 0) void fetchCategories();
		if (products.length === 0) void fetchProducts();
		if (items.length === 0) void fetchItems();

		// Request geolocation permission on page load & pre-fetch sorted branches
		initBranchLocation();

		return () => {
			stopCamera();
		};
	});

	async function fetchCategories() {
		try {
			const res = await fetch('/api/simulasi/categories');
			const json = (await res.json()) as { success?: boolean; data?: SimCategory[] };
			if (json.success && json.data) {
				categories = json.data;
				if (!customCategoryId && categories.length > 0) {
					customCategoryId = categories[0].id;
				}
			}
		} catch {
			// handled by catalog fallback state
		}
	}

	async function fetchProducts() {
		try {
			const res = await fetch('/api/simulasi/products');
			const json = (await res.json()) as { success?: boolean; data?: SimProduct[] };
			if (json.success && json.data && json.data.length > 0) {
				products = json.data;
				if (!selectedProductId) {
					selectedProductId = products[0].id;
				}
			}
		} catch {
			// handled during calculation
		}
	}

	async function fetchItems() {
		const cacheKey = `${selectedCategoryId ?? 'all'}|${searchQuery.trim().toLowerCase()}`;
		const cached = itemsCache.get(cacheKey);
		if (cached) {
			items = cached;
			catalogError = '';
			return;
		}

		isLoadingItems = true;
		catalogError = '';
		try {
			const params = new URLSearchParams({ limit: '24' });
			if (selectedCategoryId) params.set('category_id', String(selectedCategoryId));
			if (searchQuery.trim()) params.set('q', searchQuery.trim());

			const res = await fetch(`/api/simulasi/reference-prices?${params.toString()}`);
			const json = (await res.json()) as {
				success?: boolean;
				data?: SimReferenceItem[];
				message?: string;
			};
			if (json.success && json.data) {
				items = json.data;
				itemsCache.set(cacheKey, json.data);
			} else {
				catalogError = json.message || 'Gagal memuat daftar referensi barang.';
			}
		} catch {
			catalogError = 'Tidak dapat terhubung ke server referensi harga GIN.';
		} finally {
			isLoadingItems = false;
		}
	}

	function handleSearchInput() {
		clearTimeout(searchDebounceTimer);
		searchDebounceTimer = setTimeout(() => {
			void fetchItems();
		}, 350);
	}

	function selectCategory(catId: number | null) {
		selectedCategoryId = catId;
		void fetchItems();
	}

	async function chooseItem(item: SimReferenceItem) {
		const basePrice = Number(item.base_price) || 0;
		selectedItem = item;
		selectedItemName = item.display_title || item.name;
		selectedItemCategoryId = item.category_id;
		selectedItemCategoryName = item.category_name;
		selectedItemBasePrice = basePrice;
		requestedLoanAmount = null;
		requestedLoanAmountInput = '';
		appraisalError = '';

		appraisal = {
			min_estimate: Math.round(basePrice * 0.86),
			max_estimate: Math.round(basePrice * 1.2),
			appraised_value: basePrice,
			loan_amount: basePrice,
			cash_received: 0,
			admin_fee: 0,
			initial_fee: 0,
			product_name: products.find((p) => p.id === selectedProductId)?.name ?? '',
			tenor_days: products.find((p) => p.id === selectedProductId)?.tenor_days ?? 30
		};

		currentStep = 2;
		window.scrollTo({ top: 0, behavior: 'smooth' });
		await calculateAppraisal();
	}

	async function applyCustomItem(e: SubmitEvent) {
		e.preventDefault();
		customError = '';
		const parsedPrice = Number(customBasePrice);
		if (!customName.trim() || !parsedPrice || parsedPrice < 100000) {
			customError = 'Isi nama barang dan perkiraan harga pasaran minimal Rp 100.000.';
			return;
		}
		const catId = Number(customCategoryId) || categories[0]?.id || 0;
		const cat = categories.find((c) => c.id === catId);

		selectedItem = null;
		selectedItemName = customName.trim();
		selectedItemCategoryId = catId;
		selectedItemCategoryName = cat?.name ?? 'LAINNYA';
		selectedItemBasePrice = parsedPrice;
		requestedLoanAmount = null;
		requestedLoanAmountInput = '';
		appraisalError = '';

		appraisal = {
			min_estimate: Math.round(parsedPrice * 0.86),
			max_estimate: Math.round(parsedPrice * 1.2),
			appraised_value: parsedPrice,
			loan_amount: parsedPrice,
			cash_received: 0,
			admin_fee: 0,
			initial_fee: 0,
			product_name: products.find((p) => p.id === selectedProductId)?.name ?? '',
			tenor_days: products.find((p) => p.id === selectedProductId)?.tenor_days ?? 30
		};

		showCustomModal = false;
		currentStep = 2;
		window.scrollTo({ top: 0, behavior: 'smooth' });
		await calculateAppraisal();
	}

	async function calculateAppraisal() {
		const calcKey = `${selectedItemCategoryId ?? 0}|${selectedItem?.id ?? 'custom'}|${selectedItemBasePrice}|${selectedProductId ?? 0}|${requestedLoanAmount ?? 'auto'}`;
		const cachedResult = calculateCache.get(calcKey);
		if (cachedResult) {
			appraisal = cachedResult;
			if (!requestedLoanAmount && cachedResult.loan_amount) {
				requestedLoanAmount = cachedResult.loan_amount;
				requestedLoanAmountInput = formatNumberId(cachedResult.loan_amount);
			}
			appraisalError = '';
			return;
		}

		if (calculateAbortController) {
			calculateAbortController.abort();
		}
		calculateAbortController = new AbortController();
		isCalculating = true;
		appraisalError = '';

		try {
			const payload: Record<string, unknown> = {
				category_id: selectedItemCategoryId,
				reference_price_id: selectedItem ? selectedItem.id : null,
				base_price: selectedItemBasePrice,
				loan_product_id: selectedProductId
			};

			if (requestedLoanAmount && requestedLoanAmount > 0) {
				payload.requested_loan_amount = requestedLoanAmount;
			}

			const res = await fetch('/api/simulasi/calculate', {
				method: 'POST',
				signal: calculateAbortController.signal,
				headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
				body: JSON.stringify(payload)
			});

			const json = (await res.json()) as {
				success?: boolean;
				data?: AppraisalResult;
				message?: string;
			};

			if (json.success && json.data) {
				const result = json.data;
				if (!result.min_estimate && selectedItemBasePrice > 0) {
					result.min_estimate = Math.round(selectedItemBasePrice * 0.86);
					result.max_estimate = Math.round(selectedItemBasePrice * 1.2);
				}
				appraisal = result;
				calculateCache.set(calcKey, result);

				if (!requestedLoanAmount && result.loan_amount) {
					requestedLoanAmount = result.loan_amount;
					requestedLoanAmountInput = formatNumberId(result.loan_amount);
				}
			} else {
				appraisalError = json.message || 'Gagal menghitung simulasi pembiayaan.';
			}
		} catch (err) {
			if (!(err instanceof DOMException && err.name === 'AbortError')) {
				appraisalError = 'Koneksi ke server perhitungan simulasi terputus. Coba lagi.';
			}
		} finally {
			isCalculating = false;
		}
	}

	function selectProduct(productId: number) {
		selectedProductId = productId;
		void calculateAppraisal();
	}

	function handleLoanAmountInput(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const raw = input.value.replace(/\D/g, '');
		const num = raw ? parseInt(raw, 10) : 0;
		requestedLoanAmount = num;
		requestedLoanAmountInput = raw ? formatNumberId(num) : '';
		clearTimeout(calculateDebounceTimer);
		calculateDebounceTimer = setTimeout(() => {
			void calculateAppraisal();
		}, 400);
	}

	function validateLoanAmount() {
		const maxAllowed = appraisal.max_estimate || 25000000;
		const minAllowed = 100000;
		if (requestedLoanAmount && requestedLoanAmount > maxAllowed) {
			requestedLoanAmount = maxAllowed;
		} else if (requestedLoanAmount && requestedLoanAmount < minAllowed) {
			requestedLoanAmount = minAllowed;
		}
		requestedLoanAmountInput =
			requestedLoanAmount && requestedLoanAmount > 0 ? formatNumberId(requestedLoanAmount) : '';
		void calculateAppraisal();
	}

	function setLoanAmountToMax() {
		if (!appraisal.max_estimate) return;
		requestedLoanAmount = appraisal.max_estimate;
		requestedLoanAmountInput = formatNumberId(appraisal.max_estimate);
		void calculateAppraisal();
	}

	async function fetchBranches(lat?: number, lng?: number) {
		const targetKey =
			lat !== undefined && lng !== undefined ? `${lat.toFixed(3)},${lng.toFixed(3)}` : 'default';
		if (branchesFetchKey === targetKey && branches.length > 0) {
			return;
		}
		if (branchesInFlight) {
			await branchesInFlight;
			if (branchesFetchKey === targetKey && branches.length > 0) return;
		}

		isLoadingBranches = true;
		const job = (async () => {
			try {
				const params = new URLSearchParams();
				if (lat !== undefined && lng !== undefined) {
					params.set('latitude', String(lat));
					params.set('longitude', String(lng));
				}
				const qs = params.toString();
				const res = await fetch(`/api/simulasi/branches${qs ? `?${qs}` : ''}`);
				const json = (await res.json()) as { success?: boolean; data?: SimBranch[] };
				if (json.success && json.data) {
					const filtered = json.data.filter((b) => !b.name.toLowerCase().includes('head office'));
					branches = filtered;
					branchesFetchKey = targetKey;
					if (filtered.length > 0) {
						if (!bookingBranchId || lat !== undefined) {
							bookingBranchId = filtered[0].id;
						}
					}
				}
			} catch {
				// keep existing branches if any
			} finally {
				isLoadingBranches = false;
				branchesInFlight = null;
			}
		})();

		branchesInFlight = job;
		await job;
	}

	function initBranchLocation() {
		if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
			void fetchBranches();
			return;
		}

		navigator.geolocation.getCurrentPosition(
			(pos) => {
				userLocation = {
					latitude: pos.coords.latitude,
					longitude: pos.coords.longitude
				};
				void fetchBranches(userLocation.latitude, userLocation.longitude);
			},
			() => {
				void fetchBranches();
			},
			{ enableHighAccuracy: true, timeout: 7000, maximumAge: 300000 }
		);
	}

	function proceedToBooking() {
		if (branches.length === 0) {
			if (userLocation) {
				void fetchBranches(userLocation.latitude, userLocation.longitude);
			} else {
				void fetchBranches();
			}
		}
		bookingError = '';
		currentStep = 3;
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	async function openCamera() {
		cameraError = '';
		if (photoFiles.length >= 5) {
			bookingError = 'Maksimal 5 foto barang yang dapat diambil.';
			return;
		}
		if (
			typeof navigator === 'undefined' ||
			!navigator.mediaDevices ||
			!navigator.mediaDevices.getUserMedia
		) {
			cameraError =
				'Browser Anda tidak mendukung akses kamera langsung. Gunakan tombol kamera perangkat di bawah.';
			return;
		}

		stopCamera();
		cameraLoading = true;
		cameraOpen = true;

		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				video: {
					facingMode: { ideal: facingMode },
					width: { ideal: 1280 },
					height: { ideal: 960 }
				},
				audio: false
			});
			mediaStream = stream;
			if (videoEl) {
				videoEl.srcObject = stream;
				await videoEl.play().catch(() => {});
			}
		} catch {
			cameraOpen = false;
			cameraError =
				'Izin kamera ditolak atau kamera tidak tersedia. Silakan izinkan kamera atau gunakan tombol ambil foto perangkat.';
		} finally {
			cameraLoading = false;
		}
	}

	function stopCamera() {
		if (mediaStream) {
			for (const track of mediaStream.getTracks()) {
				track.stop();
			}
			mediaStream = null;
		}
		if (videoEl) {
			videoEl.srcObject = null;
		}
		cameraOpen = false;
		cameraLoading = false;
	}

	async function switchCamera() {
		facingMode = facingMode === 'environment' ? 'user' : 'environment';
		if (cameraOpen) {
			await openCamera();
		}
	}

	function capturePhoto() {
		if (!videoEl || videoEl.videoWidth === 0 || videoEl.videoHeight === 0) return;
		if (photoFiles.length >= 5) {
			stopCamera();
			return;
		}

		const canvas = document.createElement('canvas');
		canvas.width = videoEl.videoWidth;
		canvas.height = videoEl.videoHeight;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
		canvas.toBlob(
			(blob) => {
				if (!blob) return;
				const file = new File([blob], `foto-kondisi-${Date.now()}.jpg`, { type: 'image/jpeg' });
				const previewUrl = canvas.toDataURL('image/jpeg', 0.9);
				photoFiles = [...photoFiles, file];
				photoPreviews = [...photoPreviews, previewUrl];
				bookingError = '';
				if (photoFiles.length >= 5) {
					stopCamera();
				}
			},
			'image/jpeg',
			0.9
		);
	}

	$effect(() => {
		if (cameraOpen && videoEl && mediaStream && videoEl.srcObject !== mediaStream) {
			videoEl.srcObject = mediaStream;
			void videoEl.play().catch(() => {});
		}
	});

	function handlePhotoUpload(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const files = Array.from(input.files ?? []);
		bookingError = '';

		for (const file of files) {
			if (photoFiles.length >= 5) {
				bookingError = 'Maksimal 5 foto barang yang dapat diunggah.';
				break;
			}
			if (file.size > 5 * 1024 * 1024) {
				bookingError = `Ukuran foto "${file.name}" melebihi batas maksimal 5 MB.`;
				continue;
			}
			if (!file.type.startsWith('image/')) {
				bookingError = `File "${file.name}" bukan format gambar yang valid (JPG/PNG).`;
				continue;
			}
			photoFiles = [...photoFiles, file];
			const reader = new FileReader();
			reader.onload = (ev) => {
				if (typeof ev.target?.result === 'string') {
					photoPreviews = [...photoPreviews, ev.target.result];
				}
			};
			reader.readAsDataURL(file);
		}
		input.value = '';
	}

	function removePhoto(index: number) {
		photoFiles = photoFiles.filter((_, idx) => idx !== index);
		photoPreviews = photoPreviews.filter((_, idx) => idx !== index);
	}

	async function submitBooking(e: SubmitEvent) {
		e.preventDefault();
		bookingError = '';

		if (!bookingName.trim() || !bookingPhone.trim()) {
			bookingError = 'Silakan isi nama lengkap dan nomor WhatsApp Anda.';
			return;
		}
		if (!bookingBranchId) {
			bookingError = 'Silakan pilih cabang penyerahan barang.';
			return;
		}
		if (photoFiles.length === 0) {
			bookingError = 'Wajib mengambil minimal 1 foto kondisi barang menggunakan kamera.';
			return;
		}
		if (!bookingAgreeTerms) {
			bookingError = 'Harap centang persetujuan verifikasi fisik barang di cabang.';
			return;
		}

		isSubmittingBooking = true;

		try {
			const formData = new FormData();
			if (selectedItemCategoryId) {
				formData.append('collateral_category_id', String(selectedItemCategoryId));
			}
			if (selectedProductId) {
				formData.append('loan_product_id', String(selectedProductId));
			}
			formData.append('collateral_name', selectedItemName);

			const visitInfo = bookingVisitDate
				? ` | Rencana Kunjungan: ${getVisitDateDisplay(bookingVisitDate)} (${bookingVisitTimeSlot})`
				: '';
			const initialFeeFmt =
				appraisal.initial_fee_formatted || formatCurrencyIdr(appraisal.initial_fee);
			const cashReceivedFmt =
				appraisal.cash_received_formatted || formatCurrencyIdr(appraisal.cash_received);

			formData.append(
				'collateral_description',
				`Taksiran Online: ${appraisal.product_name || 'Gadai'}. Estimasi Rentang: ${formatCurrencyIdr(appraisal.min_estimate)} s/d ${formatCurrencyIdr(appraisal.max_estimate)}. Tenor ${appraisal.tenor_days || 30} Hari. Biaya Titip: ${initialFeeFmt}. Uang Bersih: ${cashReceivedFmt}${visitInfo}`
			);
			formData.append(
				'estimated_value',
				String(appraisal.appraised_value || selectedItemBasePrice)
			);
			formData.append(
				'requested_loan_amount',
				String(requestedLoanAmount || appraisal.loan_amount || 0)
			);
			formData.append('preferred_branch_id', String(bookingBranchId));
			if (bookingVisitDate) formData.append('visit_date', bookingVisitDate);
			if (bookingVisitTimeSlot) formData.append('visit_time_slot', bookingVisitTimeSlot);
			formData.append('customer_notes', bookingNotes.trim());
			formData.append('name', bookingName.trim());
			formData.append('phone', bookingPhone.trim());
			if (bookingEmail.trim()) formData.append('email', bookingEmail.trim());

			for (const file of photoFiles) {
				formData.append('collateral_photos[]', file);
			}

			const res = await fetch('/api/simulasi/book', {
				method: 'POST',
				headers: { Accept: 'application/json' },
				body: formData
			});

			const json = (await res.json()) as {
				success?: boolean;
				data?: BookingResult;
				message?: string;
			};

			if (json.success && json.data) {
				stopCamera();
				bookingResult = json.data;
				isSuccess = true;
				window.scrollTo({ top: 0, behavior: 'smooth' });
			} else {
				bookingError = json.message || 'Gagal mengirim pengajuan booking gadai.';
			}
		} catch {
			bookingError = 'Terjadi kesalahan saat menghubungi server booking GIN. Silakan coba lagi.';
		} finally {
			isSubmittingBooking = false;
		}
	}

	function resetAllSimulation() {
		stopCamera();
		showBranchPopup = false;
		currentStep = 1;
		isSuccess = false;
		bookingResult = null;
		photoFiles = [];
		photoPreviews = [];
		requestedLoanAmount = null;
		requestedLoanAmountInput = '';
		visitOption = 'today';
		bookingVisitDate = getTodayDate();
		bookingVisitTimeSlot = TIME_SLOTS[0];
		bookingNotes = '';
		bookingError = '';
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	let confirmedBranch = $derived.by((): SimBranch | null => {
		if (bookingResult?.branch) return bookingResult.branch;
		const id = bookingResult?.preferred_branch_id || Number(bookingBranchId);
		if (id) {
			const found = branches.find((b) => b.id === id);
			if (found) return found;
		}
		return branches[0] ?? null;
	});

	function formatWhatsAppNumber(phone?: string | null): string {
		if (!phone) return '6282152128998';
		const clean = phone.replace(/\D/g, '');
		if (clean.startsWith('0')) return `62${clean.slice(1)}`;
		if (clean.startsWith('8')) return `62${clean}`;
		return clean;
	}

	let whatsappConfirmationHref = $derived.by(() => {
		const branch = confirmedBranch;
		const phone = formatWhatsAppNumber(branch?.phone);
		const branchName = branch?.name ? `Kantor Cabang ${branch.name}` : 'PT Gadai Intira Nusantara';
		const reqCode = bookingResult?.request_code || '-';
		const item = bookingResult?.collateral_name || selectedItemName || '-';
		const loan =
			bookingResult?.requested_loan_amount_formatted ||
			formatCurrencyIdr(requestedLoanAmount || appraisal.loan_amount);
		const visitInfo = bookingResult?.visit_date_formatted
			? `${bookingResult.visit_date_formatted}${bookingResult.visit_time_slot ? ` (${bookingResult.visit_time_slot})` : ''}`
			: `${getVisitDateDisplay(bookingVisitDate)} (${bookingVisitTimeSlot})`;

		const message =
			`Halo ${branchName},\nSaya telah mengajukan booking gadai online melalui website dengan data:\n` +
			`• Kode Booking: ${reqCode}\n` +
			`• Barang: ${item}\n` +
			`• Nilai Pinjaman: ${loan}\n` +
			`• Rencana Kunjungan: ${visitInfo}\n\n` +
			`Mohon konfirmasi kedatangan dan kelanjutan proses taksiran saya. Terima kasih.`;

		return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
	});

	function getBranchImageUrl(branch: SimBranch | null): string {
		if (!branch) return '/foto-cabang/teluk-dalam.jpg';
		if (branch.image_url) return branch.image_url;
		const normalized = branch.name.toLowerCase();
		const matched = staticBranches.find(
			(b) =>
				normalized.includes(b.shortName.toLowerCase()) ||
				b.name.toLowerCase().includes(normalized.replace(/^kc[pk]?\s+/i, '').trim())
		);
		return matched?.image ?? '/foto-cabang/teluk-dalam.jpg';
	}

	function getBranchMapsHref(branch: SimBranch | null): string {
		if (!branch) return 'https://www.google.com/maps';
		if (branch.latitude && branch.longitude) {
			return `https://www.google.com/maps/dir/?api=1&destination=${branch.latitude},${branch.longitude}`;
		}
		const query = [branch.name, branch.address, 'Banjarmasin'].filter(Boolean).join(', ');
		return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
	}

	function getBranchWhatsappHref(branch: SimBranch | null): string {
		const phone = formatWhatsAppNumber(branch?.phone);
		const branchLabel = branch?.name ? `Cabang ${branch.name}` : 'Gadai Intira Nusantara';
		const text = `Halo ${branchLabel}, saya ingin menanyakan jadwal pengajuan gadai untuk ${selectedItemName || 'barang jaminan'}.`;
		return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
	}

	let googleMapsRouteHref = $derived.by(() => getBranchMapsHref(confirmedBranch));

	let seoTitle = $derived(data.seo?.title || 'Simulasi Gadai Online — Gadai Intira Nusantara');
	let seoDescription = $derived(
		data.seo?.description ||
			'Simulasi taksiran gadai elektronik dan kendaraan secara real-time terhubung langsung ke sistem Gadai Intira Nusantara (GIN).'
	);
	let breadcrumbJsonLd = buildBreadcrumbJsonLd([
		{ name: 'Beranda', path: '/' },
		{ name: 'Simulasi Gadai', path: '/simulasi' }
	]);
</script>

<SeoHead
	title={seoTitle}
	description={seoDescription}
	pathname="/simulasi"
	ogImage={data.seo?.og_image_url || '/logointira.png'}
	jsonLd={[breadcrumbJsonLd]}
/>

<div class="flex min-h-screen flex-col bg-slate-50/70 antialiased">
	<!-- Sticky Floating Header & Connected Stepper (matches reference UI) -->
	<header
		class="sticky top-[74px] z-30 border-b border-slate-200/90 bg-white/95 shadow-xs backdrop-blur-md"
	>
		<div class="mx-auto max-w-xl px-4 pt-3.5 pb-3">
			<!-- Top Bar: Back Button + Title + Panduan -->
			<div class="mb-3 flex items-center justify-between">
				{#if currentStep === 1}
					<a
						href="/"
						aria-label="Kembali ke Beranda"
						class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200"
					>
						<ArrowLeft class="h-4 w-4" />
					</a>
				{:else if currentStep > 1 && !isSuccess}
					<button
						type="button"
						onclick={prevStep}
						aria-label="Kembali ke langkah sebelumnya"
						class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200"
					>
						<ArrowLeft class="h-4 w-4" />
					</button>
				{:else}
					<div class="w-9" aria-hidden="true"></div>
				{/if}

				<h1 class="text-center text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
					Taksiran Gadai
				</h1>

				<button
					type="button"
					onclick={() => (showGuideModal = true)}
					class="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#1e6b50] transition hover:text-[#15513c] sm:text-sm"
				>
					<HelpCircle class="h-4 w-4" />
					<span>Panduan</span>
				</button>
			</div>

			<!-- Connected 3-Step Progress Bar -->
			<div
				class="relative flex items-center justify-between px-2"
				aria-label="Tahapan simulasi gadai"
			>
				<div class="absolute top-3.5 right-8 left-8 z-0 h-0.5 bg-slate-200" aria-hidden="true">
					<div
						class="h-full bg-[#1e6b50] transition-all duration-300"
						style={`width: ${isSuccess ? 100 : (currentStep - 1) * 50}%`}
					></div>
				</div>

				{#each [{ step: 1, label: 'Pilih Barang' }, { step: 2, label: 'Perkiraan Harga' }, { step: 3, label: 'Booking Gadai' }] as item (item.step)}
					{@const completed = currentStep > item.step || (item.step === 3 && isSuccess)}
					{@const active = currentStep === item.step && !completed}
					<div class="relative z-10 flex flex-col items-center">
						<div
							class="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold shadow-xs transition-all duration-300 {completed
								? 'bg-[#1e6b50] text-white'
								: active
									? 'bg-[#1e6b50] text-white ring-4 ring-[#1e6b50]/20'
									: 'bg-slate-200 text-slate-500'}"
						>
							{#if completed}
								<Check class="h-3.5 w-3.5" />
							{:else}
								<span>{item.step}</span>
							{/if}
						</div>
						<span
							class="mt-1 text-[11px] {currentStep >= item.step
								? 'font-bold text-slate-900'
								: 'font-semibold text-slate-400'}"
						>
							{item.label}
						</span>
					</div>
				{/each}
			</div>
		</div>
	</header>

	<!-- Main Content Container (centered max-w-xl app layout + bottom padding for floating action bar) -->
	<main class="mx-auto w-full max-w-xl flex-1 px-4 py-5 pb-44">
		<!-- ============================================================ -->
		<!-- STEP 1: PILIH BARANG                                         -->
		<!-- ============================================================ -->
		{#if currentStep === 1}
			<div in:fly={{ y: 12, duration: 240, easing: cubicOut }} class="space-y-5">
				<!-- Headline -->
				<div>
					<h2 class="text-base font-bold text-slate-800 sm:text-lg">
						Cek Harga Gadai HP, Laptop, Smartwatch, Kamera, PS, &amp; TV
					</h2>
					<p class="mt-0.5 text-xs text-slate-500">
						Pilih kategori atau ketik nama merk/tipe barang Anda
					</p>
				</div>

				<!-- Search Bar -->
				<div class="relative">
					<div
						class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400"
					>
						<Search class="h-4 w-4" />
					</div>
					<input
						type="text"
						bind:value={searchQuery}
						oninput={handleSearchInput}
						placeholder="Ketik nama merek hp/laptop (cth: iPhone 11, Asus ROG, Honda)..."
						aria-label="Cari merek atau tipe barang"
						class="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pr-10 pl-11 text-sm text-slate-800 placeholder-slate-400 shadow-xs transition focus:border-[#1e6b50] focus:ring-2 focus:ring-[#1e6b50] focus:outline-none"
					/>
					{#if searchQuery.length > 0}
						<button
							type="button"
							onclick={() => {
								searchQuery = '';
								void fetchItems();
							}}
							aria-label="Hapus pencarian"
							class="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3.5 text-slate-400 hover:text-slate-600"
						>
							<X class="h-4 w-4" />
						</button>
					{/if}
				</div>

				<!-- Category Horizontal Tabs -->
				{#if categories.length > 0}
					<div class="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
						<button
							type="button"
							onclick={() => selectCategory(null)}
							class="cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap shadow-2xs transition-all {selectedCategoryId ===
							null
								? 'bg-[#1e6b50] text-white shadow-[#1e6b50]/20'
								: 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'}"
						>
							Semua Kategori
						</button>
						{#each categories as cat (cat.id)}
							{@const catIcon = resolveIconName(cat.icon, cat.name)}
							<button
								type="button"
								onclick={() => selectCategory(cat.id)}
								class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap shadow-2xs transition-all {selectedCategoryId ===
								cat.id
									? 'bg-[#1e6b50] text-white shadow-[#1e6b50]/20'
									: 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'}"
							>
								{#if catIcon === 'smartphone'}
									<Smartphone class="h-3.5 w-3.5" />
								{:else if catIcon === 'laptop'}
									<Laptop class="h-3.5 w-3.5" />
								{:else if catIcon === 'camera'}
									<Camera class="h-3.5 w-3.5" />
								{:else if catIcon === 'gamepad'}
									<Gamepad2 class="h-3.5 w-3.5" />
								{:else if catIcon === 'tv'}
									<Tv class="h-3.5 w-3.5" />
								{:else if catIcon === 'bike'}
									<Bike class="h-3.5 w-3.5" />
								{:else if catIcon === 'watch'}
									<Watch class="h-3.5 w-3.5" />
								{:else if catIcon === 'car'}
									<Car class="h-3.5 w-3.5" />
								{:else}
									<Box class="h-3.5 w-3.5" />
								{/if}
								<span>{cat.name}</span>
								{#if cat.items_count}
									<span class="ml-0.5 text-[10px] opacity-75">({cat.items_count})</span>
								{/if}
							</button>
						{/each}
					</div>
				{/if}

				{#if catalogError}
					<div
						class="flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
					>
						<AlertCircle class="h-4 w-4 shrink-0" />
						<span>{catalogError}</span>
					</div>
				{/if}

				<!-- Items Grid (2-3 cols square-card style) -->
				{#if isLoadingItems}
					<div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
						{#each [1, 2, 3, 4, 5, 6] as skeleton (skeleton)}
							<div
								class="flex animate-pulse flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-4"
							>
								<div class="mb-3 h-24 w-24 rounded-xl bg-slate-100"></div>
								<div class="mb-2 h-3.5 w-3/4 rounded bg-slate-200"></div>
								<div class="h-3 w-1/2 rounded bg-slate-100"></div>
							</div>
						{/each}
					</div>
				{:else if items.length === 0}
					<div class="rounded-2xl border border-slate-200 bg-white p-6 py-12 text-center">
						<div
							class="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400"
						>
							<Search class="h-6 w-6" />
						</div>
						<h3 class="font-bold text-slate-700">Barang tidak ditemukan</h3>
						<p class="mx-auto mt-1 max-w-sm text-xs text-slate-500">
							Kami belum menemukan barang dengan kata kunci tersebut di referensi harga.
						</p>
						<button
							type="button"
							onclick={() => {
								customName = searchQuery.trim();
								customError = '';
								showCustomModal = true;
							}}
							class="mt-4 cursor-pointer rounded-xl bg-[#1e6b50] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#15513c]"
						>
							Input Barang Manual
						</button>
					</div>
				{:else}
					<div class="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
						{#each items as item (item.id)}
							{@const iconKey = resolveIconName(null, item.category_name)}
							<div
								role="button"
								tabindex="0"
								onclick={() => chooseItem(item)}
								onkeydown={(e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault();
										void chooseItem(item);
									}
								}}
								class="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1e6b50] hover:shadow-md"
							>
								<div
									class="relative mb-3 flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50 p-3 transition group-hover:bg-[#eef5f2]/60"
								>
									{#if item.photo_url}
										<img
											src={item.photo_url}
											alt={item.display_title}
											loading="lazy"
											class="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
										/>
									{:else}
										<div
											class="flex flex-col items-center justify-center text-slate-300 transition group-hover:text-[#1e6b50]"
										>
											{#if iconKey === 'smartphone'}
												<Smartphone class="h-10 w-10" />
											{:else if iconKey === 'laptop'}
												<Laptop class="h-10 w-10" />
											{:else if iconKey === 'camera'}
												<Camera class="h-10 w-10" />
											{:else if iconKey === 'gamepad'}
												<Gamepad2 class="h-10 w-10" />
											{:else if iconKey === 'tv'}
												<Tv class="h-10 w-10" />
											{:else if iconKey === 'bike'}
												<Bike class="h-10 w-10" />
											{:else if iconKey === 'watch'}
												<Watch class="h-10 w-10" />
											{:else if iconKey === 'car'}
												<Car class="h-10 w-10" />
											{:else}
												<Box class="h-10 w-10" />
											{/if}
											<span class="mt-1 text-[10px] font-medium text-slate-400 uppercase">
												{item.category_name}
											</span>
										</div>
									{/if}

									{#if item.brand}
										<span
											class="absolute top-2 left-2 rounded-full bg-[#eef5f2] px-2 py-0.5 text-[9px] font-bold text-[#1e6b50]"
										>
											{item.brand}
										</span>
									{/if}
								</div>

								<div class="text-center">
									<h3
										class="line-clamp-2 text-xs leading-tight font-bold text-slate-800 uppercase transition group-hover:text-[#1e6b50] sm:text-sm"
									>
										{item.display_title || item.name}
									</h3>
								</div>

								<button
									type="button"
									class="mt-3 flex w-full cursor-pointer items-center justify-center gap-1 rounded-xl bg-slate-100 py-1.5 text-xs font-semibold text-slate-700 transition group-hover:bg-[#1e6b50] group-hover:text-white"
								>
									<span>Taksir Sekarang</span>
									<ChevronRight class="h-3.5 w-3.5" />
								</button>
							</div>
						{/each}
					</div>
				{/if}

				<!-- Manual Input Trigger Card -->
				<button
					type="button"
					onclick={() => {
						customError = '';
						showCustomModal = true;
					}}
					class="w-full cursor-pointer rounded-2xl border-2 border-dashed border-slate-200 bg-white p-4 text-center shadow-2xs transition hover:border-[#1e6b50] sm:p-5"
				>
					<div
						class="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#eef5f2] text-[#1e6b50]"
					>
						<Plus class="h-5 w-5" />
					</div>
					<p class="text-sm font-bold text-slate-800">Barang Anda tidak ada di daftar?</p>
					<p class="mt-0.5 text-xs text-slate-500">
						Klik di sini untuk memasukkan nama dan perkiraan harga barang secara manual
					</p>
				</button>

				<!-- Official GIN Policy Reminder -->
				<div
					class="rounded-2xl border border-[#c8a96b]/35 bg-[#f5efe2]/60 p-4 text-xs leading-relaxed text-[#58635e]"
				>
					<div class="mb-1.5 flex items-center gap-2 font-bold text-[#171b19]">
						<ShieldAlert class="h-4 w-4 text-[#8c6b2d]" />
						<span>Ketentuan Penting Layanan GIN</span>
					</div>
					<ul class="list-disc space-y-1 pl-4">
						<li>Emas tidak diterima. GIN hanya melayani gadai barang elektronik dan kendaraan.</li>
						<li>
							Nilai akhir taksiran ditentukan setelah pemeriksaan fisik langsung di cabang GIN.
						</li>
					</ul>
				</div>
			</div>

			<!-- ============================================================ -->
			<!-- STEP 2: PERKIRAAN HARGA & PRODUK PINJAMAN                    -->
			<!-- ============================================================ -->
		{:else if currentStep === 2}
			<div in:fly={{ y: 12, duration: 240, easing: cubicOut }} class="space-y-5">
				<!-- Buruan gadai sebelum harganya turun! Card -->
				<div class="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
					<div class="p-4 sm:p-5">
						<h2 class="mb-3.5 text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
							Buruan gadai sebelum harganya turun!
						</h2>

						<!-- Item Info Row with Image -->
						<div class="flex items-center gap-3.5 border-b border-slate-100 pb-4">
							<div
								class="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 p-1.5"
							>
								{#if selectedItem?.photo_url}
									<img
										src={selectedItem.photo_url}
										alt={selectedItemName}
										class="max-h-full max-w-full object-contain"
									/>
								{:else}
									<Box class="h-6 w-6 text-[#1e6b50]" />
								{/if}
							</div>
							<div class="min-w-0 flex-1">
								<span
									class="inline-block rounded-md bg-[#eef5f2] px-2 py-0.5 text-[10px] font-bold text-[#1e6b50] uppercase"
								>
									{selectedItemCategoryName}
								</span>
								<h3
									class="mt-1 truncate text-sm leading-snug font-extrabold text-slate-900 uppercase sm:text-base"
								>
									{selectedItemName}
								</h3>
							</div>
						</div>

						<!-- Estimasi Harga Box -->
						<div class="mt-4 rounded-xl border border-[#1e6b50]/20 bg-[#eef5f2]/85 p-3.5">
							<p class="text-xs font-semibold tracking-wider text-[#1e6b50] uppercase">
								Estimasi Harga
							</p>
							<p class="mt-0.5 text-[11px] text-[#15513c]">Jika digadai kamu akan dapat:</p>
							<div class="mt-1 flex items-baseline gap-1.5">
								<p class="text-lg font-black tracking-tight text-[#1e6b50] sm:text-2xl">
									{formatCurrencyIdr(appraisal.min_estimate)} s/d {formatCurrencyIdr(
										appraisal.max_estimate
									)}
								</p>
								<span class="text-xs font-medium text-[#15513c]">*</span>
							</div>
						</div>

						<!-- Info Notice Box -->
						<div
							class="mt-3 flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50 p-3 text-xs text-slate-600"
						>
							<Info class="mt-0.5 h-4 w-4 shrink-0 text-[#1e6b50]" />
							<p class="leading-relaxed">
								Nilai akhir tergantung pada hasil pengecekan kondisi barang oleh petugas kami.
							</p>
						</div>
					</div>
				</div>

				<!-- Pilihan Produk Pinjaman -->
				<div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
					<div class="mb-3 flex items-center gap-2">
						<HandCoins class="h-4 w-4 text-[#1e6b50]" />
						<h3 class="text-sm font-bold text-slate-800 sm:text-base">Pilih Produk Pinjaman</h3>
					</div>

					<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
						{#each products as prod (prod.id)}
							<button
								type="button"
								onclick={() => selectProduct(prod.id)}
								class="flex cursor-pointer flex-col justify-between rounded-xl border-2 p-4 text-left transition-all {selectedProductId ===
								prod.id
									? 'border-[#1e6b50] bg-[#eef5f2]/70 shadow-xs ring-1 ring-[#1e6b50]'
									: 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-100/60'}"
							>
								<div class="flex items-center justify-between gap-2">
									<h4 class="text-base leading-tight font-bold text-slate-900">{prod.name}</h4>
									<span
										class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition {selectedProductId ===
										prod.id
											? 'border-[#1e6b50] bg-[#1e6b50] text-white'
											: 'border-slate-300 bg-white'}"
									>
										{#if selectedProductId === prod.id}
											<Check class="h-3.5 w-3.5" />
										{/if}
									</span>
								</div>
								<div
									class="mt-3 flex items-center justify-between border-t border-slate-200/60 pt-2.5 text-xs"
								>
									<span class="font-medium text-slate-500">Masa Tenor:</span>
									<span class="font-bold text-slate-800">{prod.tenor_days} Hari</span>
								</div>
							</button>
						{/each}
					</div>
				</div>

				<!-- Hasil Simulasi Pembiayaan Card -->
				<div class="relative rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
					<div class="mb-3 flex items-center justify-between">
						<h3 class="flex items-center gap-2 text-sm font-bold text-slate-800 sm:text-base">
							<Receipt class="h-4 w-4 text-[#1e6b50]" />
							<span>Hasil Simulasi Pembiayaan</span>
						</h3>
						{#if isCalculating}
							<span
								class="inline-flex items-center gap-1.5 rounded-full bg-[#eef5f2] px-2.5 py-0.5 text-xs font-semibold text-[#1e6b50]"
							>
								<Loader2 class="h-3 w-3 animate-spin" />
								<span>Menghitung...</span>
							</span>
						{/if}
					</div>

					{#if appraisalError}
						<div
							class="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
						>
							<AlertCircle class="h-4 w-4 shrink-0" />
							<span>{appraisalError}</span>
						</div>
					{/if}

					<!-- Input Nominal Pinjaman yang Diajukan -->
					<div class="mb-4 rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 sm:p-4">
						<div class="mb-1.5 flex items-center justify-between gap-2">
							<label for="requested-loan-input" class="text-xs font-bold text-slate-700">
								Nominal Pinjaman yang Diajukan
							</label>
							<span class="text-[11px] text-slate-500">
								Maks: <strong class="text-slate-800">
									{formatCurrencyIdr(appraisal.max_estimate)}
								</strong>
							</span>
						</div>

						<div class="relative">
							<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
								<span class="text-sm font-bold text-slate-400 sm:text-base">Rp</span>
							</div>
							<input
								id="requested-loan-input"
								type="text"
								inputmode="numeric"
								value={requestedLoanAmountInput}
								oninput={handleLoanAmountInput}
								onblur={validateLoanAmount}
								placeholder="0"
								class="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-24 pl-11 text-lg font-extrabold text-slate-900 shadow-xs transition focus:border-[#1e6b50] focus:ring-2 focus:ring-[#1e6b50] sm:text-xl"
							/>
							<button
								type="button"
								onclick={setLoanAmountToMax}
								class="absolute inset-y-1.5 right-1.5 flex cursor-pointer items-center rounded-lg border border-[#1e6b50]/25 bg-[#eef5f2] px-3 text-xs font-bold text-[#1e6b50] transition hover:bg-[#1e6b50] hover:text-white"
							>
								Maksimal
							</button>
						</div>
					</div>

					<!-- Highlights: Rentang Estimasi & Nominal Diajukan -->
					<div class="mb-4 grid grid-cols-2 gap-3">
						<div class="rounded-xl border border-slate-200 bg-slate-50 p-3">
							<p class="text-[11px] font-medium text-slate-500">Rentang Estimasi</p>
							<p class="mt-0.5 truncate text-xs font-bold text-slate-900 sm:text-sm">
								{formatCurrencyIdr(appraisal.min_estimate)} - {formatCurrencyIdr(
									appraisal.max_estimate
								)}
							</p>
						</div>
						<div class="rounded-xl border border-[#1e6b50]/20 bg-[#eef5f2] p-3">
							<p class="text-[11px] font-medium text-[#15513c]">Nominal yang Diajukan</p>
							<p class="mt-0.5 text-sm font-bold text-[#1e6b50] sm:text-base">
								{formatCurrencyIdr(requestedLoanAmount || appraisal.loan_amount)}
							</p>
						</div>
					</div>

					<!-- Net Cash Received Highlight -->
					<div
						class="mb-4 rounded-xl bg-gradient-to-tr from-[#1e6b50] to-[#0f3528] p-4 text-white shadow-sm"
					>
						<p class="text-xs font-medium tracking-wider text-white/80 uppercase">
							Perkiraan Uang Bersih Diterima
						</p>
						<p class="mt-1 text-2xl font-extrabold sm:text-3xl">
							{formatCurrencyIdr(appraisal.cash_received)}
						</p>
						<p class="mt-1 text-[11px] text-[#e6d3a7]">
							Langsung cair ke rekening atau tunai di cabang setelah verifikasi fisik.
						</p>
					</div>

					<!-- Breakdown Detail Table -->
					<div class="divide-y divide-slate-100 rounded-xl border border-slate-200 text-xs">
						<div class="flex items-center justify-between p-3">
							<span class="text-slate-500">Produk Pinjaman</span>
							<span class="font-bold text-slate-800">{appraisal.product_name || '-'}</span>
						</div>
						<div class="flex items-center justify-between p-3">
							<span class="text-slate-500">Masa Tenor Pinjaman</span>
							<span class="font-semibold text-slate-800">{appraisal.tenor_days || 30} Hari</span>
						</div>
						<div class="flex items-center justify-between p-3">
							<span class="text-slate-500">Nominal Pinjaman yang Diajukan</span>
							<span class="font-bold text-slate-800">
								{formatCurrencyIdr(requestedLoanAmount || appraisal.loan_amount)}
							</span>
						</div>
						{#if requestedLoanAmount && requestedLoanAmount !== appraisal.loan_amount}
							<div class="flex items-center justify-between p-3">
								<span class="text-slate-500">Nominal Disetujui (Tier Terdekat)</span>
								<span class="font-semibold text-[#1e6b50]">
									{formatCurrencyIdr(appraisal.loan_amount)}
								</span>
							</div>
						{/if}
						<div class="flex items-center justify-between p-3">
							<span class="text-slate-500">Biaya Administrasi</span>
							<span class="font-semibold text-slate-800">
								{formatCurrencyIdr(appraisal.admin_fee)}
							</span>
						</div>
						<div class="flex items-center justify-between bg-[#eef5f2]/40 p-3">
							<div>
								<span class="font-bold text-slate-800">Biaya Titip / Biaya Operasional</span>
								<span class="block text-[10px] text-slate-400">
									Sewa tempat &amp; pemeliharaan barang jaminan
								</span>
							</div>
							<span class="text-sm font-bold text-[#1e6b50]">
								{formatCurrencyIdr(appraisal.initial_fee)}
							</span>
						</div>
					</div>
				</div>
			</div>

			<!-- ============================================================ -->
			<!-- STEP 3: BOOKING GADAI                                        -->
			<!-- ============================================================ -->
		{:else if currentStep === 3}
			{#if isSuccess && bookingResult}
				<div
					in:scale={{ duration: 240, start: 0.96, easing: cubicOut }}
					class="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8"
				>
					<div
						class="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#eef5f2] text-[#1e6b50] shadow-xs"
					>
						<CheckCircle2 class="h-10 w-10" />
					</div>

					<span
						class="mb-2 inline-block rounded-full bg-[#eef5f2] px-3 py-1 text-xs font-bold text-[#1e6b50]"
					>
						Booking Berhasil Diajukan
					</span>
					<h2 class="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
						Pengajuan Gadai Diterima!
					</h2>
					<p class="mx-auto mt-1 max-w-md text-xs text-slate-500 sm:text-sm">
						Nomor booking Anda telah dicatat di sistem GIN. Tim cabang kami akan segera menghubungi
						Anda untuk verifikasi.
					</p>

					<!-- Ticket Code Box -->
					<div
						class="mx-auto my-5 max-w-sm rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center"
					>
						<p class="text-[11px] font-bold tracking-widest text-slate-400 uppercase">
							Kode Pengajuan (Request Code)
						</p>
						<p
							class="mt-1 font-mono text-xl font-extrabold tracking-wider text-[#1e6b50] select-all sm:text-2xl"
						>
							{bookingResult.request_code || '-'}
						</p>
						<p class="mt-1 text-xs font-semibold text-slate-700">
							{bookingResult.collateral_name || selectedItemName}
						</p>
						<p class="mt-1.5 text-sm font-bold text-slate-800">
							Nominal Pinjaman: {bookingResult.requested_loan_amount_formatted ||
								formatCurrencyIdr(requestedLoanAmount || appraisal.loan_amount)}
						</p>

						{#if bookingResult.visit_date_formatted || bookingVisitDate}
							<div
								class="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#1e6b50]/20 bg-[#eef5f2] px-3 py-1 text-xs font-semibold text-[#1e6b50]"
							>
								<Calendar class="h-3.5 w-3.5" />
								<span>
									Jadwal Kunjungan: {bookingResult.visit_date_formatted ||
										getVisitDateDisplay(bookingVisitDate)}
									({bookingResult.visit_time_slot || bookingVisitTimeSlot})
								</span>
							</div>
						{/if}

						{#if confirmedBranch}
							<div class="mt-3 border-t border-slate-200/80 pt-3 text-left text-xs">
								<div class="flex items-start justify-between gap-2">
									<div class="flex items-start gap-2 text-slate-600">
										<Store class="mt-0.5 h-4 w-4 shrink-0 text-[#1e6b50]" />
										<div>
											<p class="font-bold text-slate-800">{confirmedBranch.name}</p>
											{#if confirmedBranch.address}
												<p class="text-[11px] text-slate-500">{confirmedBranch.address}</p>
											{/if}
											{#if confirmedBranch.phone}
												<p class="mt-0.5 text-[11px] font-semibold text-[#1e6b50]">
													No. WA: {confirmedBranch.phone}
												</p>
											{/if}
										</div>
									</div>
									<a
										href={googleMapsRouteHref}
										target="_blank"
										rel="noreferrer noopener"
										class="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#1e6b50]/25 bg-[#eef5f2] px-2.5 py-1 text-[11px] font-bold text-[#1e6b50] shadow-2xs transition hover:bg-[#1e6b50] hover:text-white"
									>
										<Navigation class="h-3 w-3" />
										<span>Rute</span>
									</a>
								</div>
							</div>
						{/if}
					</div>

					<div class="mx-auto max-w-sm space-y-2.5">
						<a
							href={whatsappConfirmationHref}
							target="_blank"
							rel="noreferrer noopener"
							class="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1e6b50] py-3.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#15513c]"
						>
							<MessageCircle class="h-4 w-4" />
							<span>Konfirmasi ke WhatsApp Cabang</span>
						</a>

						<a
							href={googleMapsRouteHref}
							target="_blank"
							rel="noreferrer noopener"
							class="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white py-3 text-sm font-bold text-slate-800 shadow-xs transition hover:bg-slate-50"
						>
							<Navigation class="h-4 w-4 text-[#1e6b50]" />
							<span>Petunjuk Arah (Rute Google Maps)</span>
						</a>

						<button
							type="button"
							onclick={resetAllSimulation}
							class="w-full cursor-pointer rounded-2xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 sm:text-sm"
						>
							Buat Simulasi Baru
						</button>
					</div>
				</div>
			{:else}
				<form id="booking-form" onsubmit={submitBooking} novalidate class="space-y-5">
					<!-- Summary Header Banner -->
					<div
						class="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
					>
						<div class="min-w-0">
							<p class="text-xs font-medium text-slate-500">Barang Jaminan:</p>
							<p class="truncate text-sm font-bold text-slate-800">{selectedItemName}</p>
							<p class="mt-0.5 text-xs text-slate-500">
								Produk: {appraisal.product_name || '-'} ({appraisal.tenor_days || 30} Hari)
							</p>
							<p class="mt-0.5 text-xs font-semibold text-slate-700">
								Nominal Diajukan: {formatCurrencyIdr(requestedLoanAmount || appraisal.loan_amount)}
							</p>
							<p class="mt-0.5 text-xs font-semibold text-[#1e6b50]">
								Uang Bersih: {formatCurrencyIdr(appraisal.cash_received)}
							</p>
						</div>
						<div class="shrink-0 text-right">
							<span class="rounded-md bg-[#eef5f2] px-2.5 py-1 text-xs font-bold text-[#1e6b50]">
								Estimasi Online
							</span>
						</div>
					</div>

					<!-- Customer Info Card -->
					<div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
						<h2 class="mb-3 text-sm font-bold text-slate-800 sm:text-base">Informasi Nasabah</h2>

						<div class="space-y-3">
							<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
								<div>
									<label for="booking-name" class="mb-1 block text-xs font-semibold text-slate-700">
										Nama Lengkap <span class="text-rose-500">*</span>
									</label>
									<input
										id="booking-name"
										type="text"
										bind:value={bookingName}
										placeholder="Nama sesuai KTP"
										required
										class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#1e6b50] focus:ring-2 focus:ring-[#1e6b50] focus:outline-none sm:text-sm"
									/>
								</div>
								<div>
									<label
										for="booking-phone"
										class="mb-1 block text-xs font-semibold text-slate-700"
									>
										No. WhatsApp <span class="text-rose-500">*</span>
									</label>
									<input
										id="booking-phone"
										type="tel"
										bind:value={bookingPhone}
										placeholder="Contoh: 081234567890"
										required
										class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#1e6b50] focus:ring-2 focus:ring-[#1e6b50] focus:outline-none sm:text-sm"
									/>
								</div>
							</div>
							<div>
								<label for="booking-email" class="mb-1 block text-xs font-semibold text-slate-700">
									Alamat Email (Opsional)
								</label>
								<input
									id="booking-email"
									type="email"
									bind:value={bookingEmail}
									placeholder="nama@email.com"
									class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#1e6b50] focus:ring-2 focus:ring-[#1e6b50] focus:outline-none sm:text-sm"
								/>
							</div>
						</div>
					</div>

					<!-- Detail Cabang & Penyerahan Barang -->
					<div class="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
						<h2 class="flex items-center gap-2 text-sm font-bold text-slate-800 sm:text-base">
							<MapPin class="h-4 w-4 text-[#1e6b50]" />
							<span>Detail Cabang &amp; Penyerahan Barang</span>
						</h2>

						<!-- Branch Selection -->
						<div>
							<label
								for="booking-branch"
								class="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
							>
								<Store class="h-3.5 w-3.5 text-[#1e6b50]" />
								<span>Pilih Cabang Penyerahan</span>
								<span class="text-rose-500">*</span>
							</label>

							<select
								id="booking-branch"
								bind:value={bookingBranchId}
								required
								class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#1e6b50] focus:ring-2 focus:ring-[#1e6b50] focus:outline-none sm:text-sm"
							>
								{#if branches.length === 0}
									<option value="">
										{isLoadingBranches ? 'Memuat daftar cabang...' : '-- Pilih Cabang --'}
									</option>
								{:else}
									{#each branches as branch, idx (branch.id)}
										<option value={branch.id}>
											{idx === 0 && branch.distance_formatted
												? 'Terdekat: '
												: ''}{branch.name}{branch.distance_formatted
												? ` (${branch.distance_formatted})`
												: ''}
										</option>
									{/each}
								{/if}
							</select>

							{#if confirmedBranch}
								<button
									type="button"
									onclick={() => (showBranchPopup = true)}
									class="mt-2.5 flex w-full cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-left transition hover:border-[#1e6b50]/50 hover:bg-[#eef5f2]/40"
								>
									<img
										src={getBranchImageUrl(confirmedBranch)}
										alt={confirmedBranch.name}
										class="h-12 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
									/>
									<div class="min-w-0 flex-1">
										<div class="flex flex-wrap items-center gap-1.5">
											<p class="truncate text-xs font-bold text-slate-800">
												{confirmedBranch.name}
											</p>
											{#if confirmedBranch.distance_formatted}
												<span
													class="rounded-full bg-[#eef5f2] px-2 py-0.5 text-[10px] font-bold text-[#1e6b50]"
												>
													{confirmedBranch.distance_formatted}
												</span>
											{/if}
										</div>
										<p class="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
											{confirmedBranch.address ||
												'Tap untuk melihat detail, rute & WhatsApp cabang'}
										</p>
									</div>
									<span
										class="shrink-0 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1e6b50] ring-1 ring-[#1e6b50]/20"
									>
										Detail
									</span>
								</button>
							{/if}
						</div>

						<!-- Visit Schedule Selection -->
						<div>
							<div class="mb-1.5 flex items-center justify-between gap-2">
								<span class="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
									<Calendar class="h-3.5 w-3.5 text-[#1e6b50]" />
									<span>Kapan Ingin Berkunjung?</span>
									<span class="text-rose-500">*</span>
								</span>
								<span class="text-[11px] font-bold text-[#1e6b50]">
									{getVisitDateDisplay(bookingVisitDate)}
								</span>
							</div>

							<div class="mb-2.5 grid grid-cols-3 gap-2">
								<button
									type="button"
									onclick={() => setVisitOption('today')}
									class="flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-2.5 text-xs font-bold transition {visitOption ===
									'today'
										? 'border-[#1e6b50] bg-[#eef5f2] text-[#1e6b50] shadow-xs ring-1 ring-[#1e6b50]'
										: 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'}"
								>
									<span>Hari Ini</span>
									<span class="text-[10px] font-normal text-slate-500">
										{formatDateShort(getTodayDate())}
									</span>
								</button>

								<button
									type="button"
									onclick={() => setVisitOption('tomorrow')}
									class="flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-2.5 text-xs font-bold transition {visitOption ===
									'tomorrow'
										? 'border-[#1e6b50] bg-[#eef5f2] text-[#1e6b50] shadow-xs ring-1 ring-[#1e6b50]'
										: 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'}"
								>
									<span>Besok</span>
									<span class="text-[10px] font-normal text-slate-500">
										{formatDateShort(getTomorrowDate())}
									</span>
								</button>

								<button
									type="button"
									onclick={() => setVisitOption('custom')}
									class="flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-2.5 text-xs font-bold transition {visitOption ===
									'custom'
										? 'border-[#1e6b50] bg-[#eef5f2] text-[#1e6b50] shadow-xs ring-1 ring-[#1e6b50]'
										: 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'}"
								>
									<span>Pilih Jadwal</span>
									<span class="text-[10px] font-normal text-slate-500">Tentukan Tanggal</span>
								</button>
							</div>

							{#if visitOption === 'custom'}
								<div
									transition:fade={{ duration: 150 }}
									class="mb-2.5 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
								>
									<label
										for="visit-date-input"
										class="block text-[11px] font-semibold text-slate-600"
									>
										Pilih Tanggal Kedatangan:
									</label>
									<input
										id="visit-date-input"
										type="date"
										min={getTodayDate()}
										bind:value={bookingVisitDate}
										class="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium focus:border-[#1e6b50] focus:ring-2 focus:ring-[#1e6b50] focus:outline-none sm:text-sm"
									/>
								</div>
							{/if}

							<!-- Time Slot Selection -->
							<div>
								<span class="mb-1 block text-[11px] font-semibold text-slate-600">
									Perkiraan Waktu Kedatangan:
								</span>
								<div class="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
									{#each TIME_SLOTS as slot (slot)}
										<button
											type="button"
											onclick={() => (bookingVisitTimeSlot = slot)}
											class="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border px-1.5 py-2 text-center text-[11px] font-medium transition sm:text-xs {bookingVisitTimeSlot ===
											slot
												? 'border-[#1e6b50] bg-[#eef5f2] font-bold text-[#1e6b50] ring-1 ring-[#1e6b50]'
												: 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'}"
										>
											<Clock class="hidden h-3 w-3 shrink-0 sm:inline" />
											<span>{slot}</span>
										</button>
									{/each}
								</div>
							</div>
						</div>

						<!-- Photos Capture (Mandatory In-Page OpenCam, 1-5 photos) -->
						<div>
							<div class="mb-2 flex items-center justify-between gap-2">
								<span class="text-xs font-semibold text-slate-700">
									Foto Kondisi Barang <span class="text-rose-500">*</span>
								</span>
								<span class="text-[11px] font-medium text-slate-500">
									Wajib min. 1 • Maks. 5 foto
								</span>
							</div>

							<!-- Inline OpenCam Viewfinder -->
							{#if cameraOpen}
								<div
									transition:fade={{ duration: 160 }}
									class="mb-3 overflow-hidden rounded-2xl border border-[#1e6b50]/30 bg-slate-950 shadow-sm"
								>
									<div class="relative aspect-4/3 w-full bg-slate-900">
										<video
											bind:this={videoEl}
											autoplay
											playsinline
											muted
											class="h-full w-full object-cover"
										></video>
										{#if cameraLoading}
											<div
												class="absolute inset-0 flex items-center justify-center bg-slate-900/70 text-xs font-semibold text-white"
											>
												<Loader2 class="mr-2 h-4 w-4 animate-spin" />
												<span>Membuka kamera...</span>
											</div>
										{/if}
									</div>
									<div class="flex items-center justify-between gap-2 bg-slate-900 px-3 py-2.5">
										<button
											type="button"
											onclick={switchCamera}
											class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
										>
											<RefreshCw class="h-3.5 w-3.5" />
											<span>Putar</span>
										</button>
										<button
											type="button"
											onclick={capturePhoto}
											disabled={cameraLoading}
											class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1e6b50] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#15513c] disabled:opacity-50"
										>
											<Camera class="h-4 w-4" />
											<span>Ambil Foto</span>
										</button>
										<button
											type="button"
											onclick={stopCamera}
											class="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white/85 transition hover:bg-rose-600 hover:text-white"
										>
											<X class="h-3.5 w-3.5" />
											<span>Tutup</span>
										</button>
									</div>
								</div>
							{/if}

							{#if cameraError}
								<div
									class="mb-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800"
								>
									{cameraError}
								</div>
							{/if}

							<!-- Captured Photos Grid + OpenCam Trigger -->
							<div class="mb-2 grid grid-cols-4 gap-2">
								{#each photoPreviews as preview, index (index)}
									<div
										class="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
									>
										<img
											src={preview}
											alt={`Foto barang ${index + 1}`}
											class="h-full w-full object-cover"
										/>
										<button
											type="button"
											onclick={() => removePhoto(index)}
											aria-label="Hapus foto"
											class="absolute top-1 right-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-rose-600 text-white"
										>
											<X class="h-3 w-3" />
										</button>
									</div>
								{/each}

								{#if photoPreviews.length < 5 && !cameraOpen}
									<button
										type="button"
										onclick={openCamera}
										class="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#1e6b50]/40 bg-[#eef5f2]/40 text-[#1e6b50] transition hover:border-[#1e6b50] hover:bg-[#eef5f2]"
									>
										<Camera class="h-5 w-5" />
										<span class="mt-1 text-[10px] font-bold">Buka Kamera</span>
									</button>
								{/if}
							</div>

							{#if cameraError && photoPreviews.length < 5}
								<label
									class="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
								>
									<input
										type="file"
										accept="image/*"
										capture="environment"
										onchange={handlePhotoUpload}
										class="hidden"
									/>
									<Camera class="h-3.5 w-3.5 text-[#1e6b50]" />
									<span>Ambil via Kamera Perangkat</span>
								</label>
							{/if}

							<p class="text-[11px] text-slate-400">
								Ambil minimal 1 foto fisik barang langsung menggunakan kamera untuk mempercepat
								verifikasi.
							</p>
						</div>

						<!-- Notes -->
						<div>
							<label for="booking-notes" class="mb-1 block text-xs font-semibold text-slate-700">
								Catatan Tambahan (Opsional)
							</label>
							<textarea
								id="booking-notes"
								rows="2"
								bind:value={bookingNotes}
								placeholder="Kelengkapan dus, charger bawaan, atau info lainnya..."
								class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#1e6b50] focus:ring-2 focus:ring-[#1e6b50] focus:outline-none sm:text-sm"
							></textarea>
						</div>

						<!-- Terms Agreement -->
						<label class="flex cursor-pointer items-start gap-2 pt-1 text-xs text-slate-600">
							<input
								type="checkbox"
								bind:checked={bookingAgreeTerms}
								class="mt-0.5 rounded border-slate-300 text-[#1e6b50] focus:ring-[#1e6b50]"
							/>
							<span>
								Saya menyetujui taksiran dan bersedia membawa fisik barang ke cabang PT Gadai Intira
								Nusantara untuk validasi.
							</span>
						</label>
					</div>

					{#if bookingError}
						<div
							class="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
						>
							<AlertCircle class="h-4 w-4 shrink-0 text-rose-600" />
							<span>{bookingError}</span>
						</div>
					{/if}
				</form>
			{/if}
		{/if}
	</main>

	<!-- Floating Bottom Action Bar for Step 2 -->
	{#if currentStep === 2 && !isSuccess}
		<div
			transition:fly={{ y: 24, duration: 220, easing: cubicOut }}
			class="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200/90 bg-white/95 px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur-md"
		>
			<div class="mx-auto max-w-xl space-y-1.5">
				<button
					type="button"
					onclick={proceedToBooking}
					disabled={isCalculating || appraisal.grade === 'D'}
					class="flex w-full cursor-pointer items-center justify-center rounded-2xl bg-[#1e6b50] py-3.5 text-base font-extrabold tracking-tight text-white shadow-md transition hover:bg-[#15513c] hover:shadow-lg disabled:cursor-not-allowed disabled:bg-slate-300"
				>
					<span>Lanjut</span>
				</button>
				<button
					type="button"
					onclick={() => {
						currentStep = 1;
						window.scrollTo({ top: 0, behavior: 'smooth' });
					}}
					class="w-full cursor-pointer py-1 text-center text-sm font-bold text-[#1e6b50] transition hover:text-[#15513c]"
				>
					Cek Nilai Barang Lain
				</button>
			</div>
		</div>
	{/if}

	<!-- Floating Bottom Action Bar for Step 3 -->
	{#if currentStep === 3 && !isSuccess}
		<div
			transition:fly={{ y: 24, duration: 220, easing: cubicOut }}
			class="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200/90 bg-white/95 px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur-md"
		>
			<div class="mx-auto max-w-xl space-y-1.5">
				<button
					type="submit"
					form="booking-form"
					disabled={isSubmittingBooking ||
						!bookingAgreeTerms ||
						!bookingBranchId ||
						photoFiles.length === 0 ||
						!bookingName.trim() ||
						!bookingPhone.trim()}
					class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#1e6b50] py-3.5 text-base font-extrabold tracking-tight text-white shadow-md transition hover:bg-[#15513c] hover:shadow-lg disabled:cursor-not-allowed disabled:bg-slate-300"
				>
					{#if isSubmittingBooking}
						<Loader2 class="h-4 w-4 animate-spin" />
						<span>Memproses Pengajuan...</span>
					{:else}
						<span>Lanjut Booking</span>
					{/if}
				</button>
				<button
					type="button"
					onclick={prevStep}
					class="w-full cursor-pointer py-1 text-center text-sm font-bold text-[#1e6b50] transition hover:text-[#15513c]"
				>
					Kembali ke Perkiraan Harga
				</button>
			</div>
		</div>
	{/if}

	<!-- Floating Help Widget on Step 1 -->
	{#if currentStep === 1}
		<div class="fixed right-6 bottom-6 z-30">
			<a
				href="https://wa.me/6283861259298?text=Halo%20PT%20Gadai%20Intira%20Nusantara,%20saya%20butuh%20bantuan%20terkait%20simulasi%20gadai"
				target="_blank"
				rel="noreferrer noopener"
				class="group flex items-center gap-2 rounded-full border border-[#1e6b50]/25 bg-white py-2 pr-4 pl-3 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
			>
				<div
					class="flex h-8 w-8 items-center justify-center rounded-full bg-[#eef5f2] text-[#1e6b50]"
				>
					<MessageCircle class="h-4 w-4" />
				</div>
				<div class="text-left">
					<span class="-mb-0.5 block text-[10px] font-medium text-slate-400">Ada pertanyaan?</span>
					<span class="text-xs font-bold text-slate-800 transition group-hover:text-[#1e6b50]">
						Butuh Bantuan?
					</span>
				</div>
			</a>
		</div>
	{/if}
</div>

<!-- Branch Detail Popup Card -->
{#if showBranchPopup && confirmedBranch}
	<div
		transition:fade={{ duration: 150 }}
		onclick={() => (showBranchPopup = false)}
		role="dialog"
		aria-modal="true"
		aria-label={`Detail ${confirmedBranch.name}`}
		tabindex="-1"
		onkeydown={(e) => {
			if (e.key === 'Escape') showBranchPopup = false;
		}}
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
	>
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<div
			transition:scale={{ duration: 180, start: 0.95 }}
			onclick={(e) => e.stopPropagation()}
			onkeydown={(e) => e.stopPropagation()}
			role="document"
			class="relative w-full max-w-[290px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
		>
			<button
				type="button"
				onclick={() => (showBranchPopup = false)}
				aria-label="Tutup detail cabang"
				class="absolute top-2.5 right-2.5 z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-slate-900/70 text-white transition hover:bg-slate-900"
			>
				<X class="h-3.5 w-3.5" />
			</button>

			<img
				src={getBranchImageUrl(confirmedBranch)}
				alt={confirmedBranch.name}
				class="aspect-16/10 w-full bg-slate-100 object-cover"
			/>

			<div class="p-4">
				<div class="flex flex-wrap items-center gap-1.5">
					<h3 class="text-sm font-extrabold text-slate-900">{confirmedBranch.name}</h3>
					{#if confirmedBranch.distance_formatted}
						<span
							class="rounded-full bg-[#eef5f2] px-2 py-0.5 text-[10px] font-bold text-[#1e6b50]"
						>
							{confirmedBranch.distance_formatted}
						</span>
					{/if}
				</div>
				{#if confirmedBranch.address}
					<p class="mt-1 text-xs leading-relaxed text-slate-500">{confirmedBranch.address}</p>
				{/if}

				<div class="mt-3.5 grid grid-cols-2 gap-2">
					<a
						href={getBranchMapsHref(confirmedBranch)}
						target="_blank"
						rel="noreferrer noopener"
						class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1e6b50] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#15513c]"
					>
						<Navigation class="h-3.5 w-3.5" />
						<span>Rute</span>
					</a>
					<a
						href={getBranchWhatsappHref(confirmedBranch)}
						target="_blank"
						rel="noreferrer noopener"
						class="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#1e6b50]/25 bg-[#eef5f2] px-3 py-2 text-xs font-bold text-[#1e6b50] transition hover:bg-[#1e6b50] hover:text-white"
					>
						<MessageCircle class="h-3.5 w-3.5" />
						<span>WhatsApp</span>
					</a>
				</div>
			</div>
		</div>
	</div>
{/if}

<!-- Manual Item Modal -->
{#if showCustomModal}
	<div
		transition:fade={{ duration: 150 }}
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
		role="dialog"
		aria-modal="true"
		aria-labelledby="custom-item-modal-title"
	>
		<div
			transition:scale={{ duration: 180, start: 0.96 }}
			class="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-xl"
		>
			<div class="mb-4 flex items-center justify-between">
				<h3 id="custom-item-modal-title" class="text-base font-bold text-slate-800">
					Input Barang Manual
				</h3>
				<button
					type="button"
					onclick={() => (showCustomModal = false)}
					aria-label="Tutup modal"
					class="cursor-pointer rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<form onsubmit={applyCustomItem} class="space-y-3.5">
				<div>
					<label for="custom-cat" class="mb-1 block text-xs font-semibold text-slate-700">
						Kategori Barang
					</label>
					<select
						id="custom-cat"
						bind:value={customCategoryId}
						class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#1e6b50] focus:ring-2 focus:ring-[#1e6b50] focus:outline-none sm:text-sm"
					>
						{#each categories as cat (cat.id)}
							<option value={cat.id}>{cat.name}</option>
						{/each}
					</select>
				</div>

				<div>
					<label for="custom-name" class="mb-1 block text-xs font-semibold text-slate-700">
						Nama / Merk &amp; Tipe Barang
					</label>
					<input
						id="custom-name"
						type="text"
						bind:value={customName}
						placeholder="Contoh: Laptop ASUS ZenBook 14"
						class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#1e6b50] focus:ring-2 focus:ring-[#1e6b50] focus:outline-none sm:text-sm"
					/>
				</div>

				<div>
					<label for="custom-price" class="mb-1 block text-xs font-semibold text-slate-700">
						Perkiraan Harga Pasaran Baru/Bekas (Rp)
					</label>
					<input
						id="custom-price"
						type="number"
						min="100000"
						step="50000"
						bind:value={customBasePrice}
						placeholder="Contoh: 3000000"
						class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:border-[#1e6b50] focus:ring-2 focus:ring-[#1e6b50] focus:outline-none sm:text-sm"
					/>
				</div>

				{#if customError}
					<p class="text-xs font-medium text-rose-600">{customError}</p>
				{/if}

				<button
					type="submit"
					class="mt-2 w-full cursor-pointer rounded-xl bg-[#1e6b50] py-3 text-sm font-bold text-white transition hover:bg-[#15513c]"
				>
					Lanjut ke Perkiraan Harga
				</button>
			</form>
		</div>
	</div>
{/if}

<!-- Panduan Taksiran Modal -->
{#if showGuideModal}
	<div
		transition:fade={{ duration: 150 }}
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
		role="dialog"
		aria-modal="true"
		aria-labelledby="guide-modal-title"
	>
		<div
			transition:scale={{ duration: 180, start: 0.96 }}
			class="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-xl"
		>
			<div class="mb-4 flex items-center justify-between">
				<h3 id="guide-modal-title" class="text-base font-bold text-slate-800">
					Panduan Taksiran Gadai
				</h3>
				<button
					type="button"
					onclick={() => (showGuideModal = false)}
					aria-label="Tutup panduan"
					class="cursor-pointer rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<div class="space-y-3 text-xs text-slate-600">
				<div class="rounded-xl bg-slate-50 p-3">
					<p class="font-bold text-slate-800">1. Pilih Barang Jaminan</p>
					<p class="mt-0.5">
						Pilih kategori atau cari merek/tipe barang Anda (HP, Laptop, Kamera, PS, TV, atau
						Kendaraan). Jika tidak tersedia, gunakan fitur Input Barang Manual.
					</p>
				</div>
				<div class="rounded-xl bg-slate-50 p-3">
					<p class="font-bold text-slate-800">2. Pilih Produk &amp; Nominal Pinjaman</p>
					<p class="mt-0.5">
						Pilih produk pinjaman sesuai masa tenor yang diinginkan, lalu sesuaikan nominal pinjaman
						untuk melihat perkiraan uang bersih dan biaya titip secara real-time.
					</p>
				</div>
				<div class="rounded-xl bg-slate-50 p-3">
					<p class="font-bold text-slate-800">3. Booking &amp; Verifikasi di Cabang</p>
					<p class="mt-0.5">
						Pilih cabang terdekat dan jadwal kunjungan. Anda akan mendapatkan kode pengajuan untuk
						dibawa bersama fisik barang ke cabang GIN.
					</p>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	.no-scrollbar::-webkit-scrollbar {
		display: none;
	}
	.no-scrollbar {
		-ms-overflow-style: none;
		scrollbar-width: none;
	}
</style>
