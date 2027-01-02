    const loadLocalScript = (src, readyCheck) => {
      if (readyCheck && readyCheck()) return Promise.resolve();
      const scriptPromises = window.__sunLocalScriptPromises || (window.__sunLocalScriptPromises = {});
      if (scriptPromises[src]) return scriptPromises[src];

      const promise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = () => {
          if (!readyCheck || readyCheck()) {
            resolve();
          } else {
            reject(new Error(`離線工具載入不完整：${src}`));
          }
        };
        script.onerror = () => reject(new Error(`無法載入離線工具：${src}`));
        document.head.appendChild(script);
      });

      scriptPromises[src] = promise;
      promise.catch(() => {
        delete scriptPromises[src];
      });
      return promise;
    };
    window.__sunLoadLocalScript = loadLocalScript;

    (async () => {
      try {
        await loadLocalScript('./js/chart-scale.js?v=20270102174231', () => window.GrowthChartScale);
      } catch (error) {
        console.error('無法載入圖表資料：', error);
        document.getElementById('root').textContent = '無法載入圖表資料，請重新整理頁面後再試。';
        return;
      }

      const Icon = ({ name, className = "w-5 h-5", ...props }) => {
      const icons = {
        sun: <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" />,
        edit: <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />,
        mic: <g><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8" /></g>,
        waveform: <g><path d="M3 10v4m4-8v12m4-15v18m4-14v10m4-7v4" /></g>,
        heart: <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />,
        calendar: <path d="M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />,
        droplet: <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 15.1 5 17 5 15a7 7 0 0 0 7 7z" />,
        clock: <g><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></g>,
        moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
        plus: <path d="M5 12h14m-7-7v14" />,
        check: <path d="M20 6 9 17l-5-5" />,
        x: <g><path d="M18 6 6 18" /><path d="M6 6l12 12" /></g>,
        send: <g><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></g>,
        trendingUp: <g><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></g>,
        eye: <g><path d="M2 12c2.5-4.5 5.8-7 10-7c4.2 0 7.5 2.5 10 7c-2.5 4.5-5.8 7-10 7c-4.2 0-7.5-2.5-10-7Z" /><circle cx="12" cy="12" r="3" /></g>,
        stethoscope: <g><path d="M4.8 2.3A.3.3 0 0 0 4.5 2.6V8A6 6 0 0 0 16.5 8V2.6a.3.3 0 0 0-.3-.3h-1.4a.3.3 0 0 0-.3.3V8a4 4 0 0 1-8 0V2.6a.3.3 0 0 0-.3-.3z" /><path d="M12 14v4a2 2 0 0 0 2 2h2a3 3 0 0 0 3-3V11" /></g>,
        sparkles: <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />,
        user: <g><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></g>,
        info: <g><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></g>,
        download: <g><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></g>,
        settings: <g><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.42 1.42-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.04 1.56V20h-2v-.48A1.7 1.7 0 0 0 12.34 18a1.7 1.7 0 0 0-1.88.34l-.06.06-1.42-1.42.06-.06A1.7 1.7 0 0 0 9.38 15a1.7 1.7 0 0 0-1.56-1.04H7.34v-2h.48A1.7 1.7 0 0 0 9.38 10.9a1.7 1.7 0 0 0-.34-1.88l-.06-.06 1.42-1.42.06.06a1.7 1.7 0 0 0 1.88.34A1.7 1.7 0 0 0 13.38 6.38V5.9h2v.48A1.7 1.7 0 0 0 16.42 7.94a1.7 1.7 0 0 0 1.88-.34l.06-.06 1.42 1.42-.06.06a1.7 1.7 0 0 0-.34 1.88A1.7 1.7 0 0 0 20.94 11.94h.48v2h-.48A1.7 1.7 0 0 0 19.4 15z" /></g>,
        upload: <g><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></g>,
        database: <g><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /></g>,
        hardDrive: <g><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 14h18M7 17h.01M11 17h.01" /></g>,
        copy: <g><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></g>,
        trash: <g><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></g>,
        alertTriangle: <g><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></g>,
        refresh: <g><path d="M21.5 2v6h-6" /><path d="M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" /></g>,
        book: <g><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /><line x1="9" y1="7" x2="15" y2="7" /><line x1="9" y1="11" x2="15" y2="11" /></g>,
        tag: <g><path d="M12 2H2v10l11 11 10-10L12 2z" /><circle cx="7" cy="7" r="1.5" /></g>
      };

      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          {...props}
        >
          {icons[name] || <circle cx="12" cy="12" r="10" />}
        </svg>
      );
    };

    const WHO_GROWTH_DATA = GrowthChartScale.WHO_GROWTH_DATA;
    const formatLocalDateTime = (date = new Date()) => {
      const pad = (value) => String(value).padStart(2, '0');
      const year = date.getFullYear();
      const month = pad(date.getMonth() + 1);
      const day = pad(date.getDate());
      const hours = pad(date.getHours());
      const minutes = pad(date.getMinutes());
      const seconds = pad(date.getSeconds());
      return `${year}-${month}-${day}  ${hours}:${minutes}:${seconds}`;
    };

    const formatLocalDateTimeForFileName = (date = new Date()) => {
      const pad = (value) => String(value).padStart(2, '0');
      const year = date.getFullYear();
      const month = pad(date.getMonth() + 1);
      const day = pad(date.getDate());
      const hours = pad(date.getHours());
      const minutes = pad(date.getMinutes());
      const seconds = pad(date.getSeconds());
      return `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
    };

    const getLocalDateString = (date = new Date()) => {
      const pad = (value) => String(value).padStart(2, '0');
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    };

    const parseDateOnly = (value) => {
      if (!value || typeof value !== 'string') return null;
      const trimmed = value.trim();
      const directMatch = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
      if (directMatch) {
        return new Date(Number(directMatch[1]), Number(directMatch[2]) - 1, Number(directMatch[3]));
      }
      const compactMatch = trimmed.match(/^(\d{4})(\d{2})(\d{2})$/);
      if (compactMatch) {
        return new Date(Number(compactMatch[1]), Number(compactMatch[2]) - 1, Number(compactMatch[3]));
      }
      const parsed = new Date(trimmed);
      return isNaN(parsed.getTime()) ? null : parsed;
    };

    const formatAgeText = (value, prefix = '矯正', isDays = false) => {
      const totalDays = isDays ? value : Math.round(Math.abs(value) * 30.4375);
      const absDays = Math.abs(totalDays);
      if (absDays > 24 * 30.4375) return '已滿 2 歲';
      if (totalDays < 0) {
        return `預產期前 ${Math.max(0, Math.floor(absDays))} 天`;
      }
      const wholeMonths = Math.floor(absDays / 30.4375);
      const remainingDays = Math.floor(absDays % 30.4375);
      return `${prefix} ${wholeMonths} 個月 ${remainingDays} 天`;
    };

    const sanitizeDateStr = (str) => {
      if (!str || typeof str !== 'string') return getLocalDateString();
      let cleaned = str.trim();
      
      if (/^\d{6}-\d{2}-\d{2}$/.test(cleaned)) {
        const year = cleaned.slice(0, 4);
        const month = cleaned.slice(4, 6);
        const day = cleaned.slice(10, 12);
        cleaned = `${year}-${month}-${day}`;
      } else if (/^\d{6}/.test(cleaned)) {
        const year = cleaned.slice(0, 4);
        cleaned = year + cleaned.slice(6);
      }

      const dateObj = parseDateOnly(cleaned);
      if (!dateObj) {
        return getLocalDateString();
      }

      const yr = dateObj.getFullYear();
      if (yr > 2035 || yr < 2010) {
        const now = new Date();
        dateObj.setFullYear(now.getFullYear());
      }

      return getLocalDateString(dateObj);
    };

    const getCalendarAgeParts = (startDate, endDate) => {
      if (!startDate || !endDate || endDate < startDate) return { months: 0, days: 0 };
      let months = (endDate.getFullYear() - startDate.getFullYear()) * 12
        + endDate.getMonth() - startDate.getMonth();
      const getAnchorDate = (monthCount) => {
        const anchor = new Date(startDate.getFullYear(), startDate.getMonth() + monthCount, 1);
        const lastDay = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0).getDate();
        anchor.setDate(Math.min(startDate.getDate(), lastDay));
        return anchor;
      };
      let anchorDate = getAnchorDate(months);
      if (endDate < anchorDate) {
        months -= 1;
        anchorDate = getAnchorDate(months);
      }
      return {
        months: Math.max(0, months),
        days: Math.max(0, Math.floor((endDate - anchorDate) / (1000 * 60 * 60 * 24)))
      };
    };

    // Helper: calculate ages for a given measurement date
    const getAgesForDate = (measurementDateStr, birthDateStr, dueDateStr) => {
      const MS_PER_DAY = 1000 * 60 * 60 * 24;
      const measurementClean = measurementDateStr ? sanitizeDateStr(measurementDateStr) : getLocalDateString();
      const measurementDate = parseDateOnly(measurementClean);
      const birthClean = birthDateStr ? sanitizeDateStr(birthDateStr) : null;
      const dueClean = dueDateStr ? sanitizeDateStr(dueDateStr) : null;
      const birthDate = birthClean ? parseDateOnly(birthClean) : null;
      const dueDate = dueClean ? parseDateOnly(dueClean) : null;

      // Chronological age (measurement - birth)
      let chronoDays = 0;
      if (birthDate && measurementDate) {
        chronoDays = Math.floor((measurementDate - birthDate) / MS_PER_DAY);
        if (chronoDays < 0) chronoDays = 0;
      }

      // Corrected age (measurement - due)
      let correctedDays = 0;
      if (dueDate && measurementDate) {
        correctedDays = Math.floor((measurementDate - dueDate) / MS_PER_DAY);
      } else {
        correctedDays = chronoDays; // fallback
      }

      const chronoMonths = chronoDays / 30.4375;
      const correctedMonths = correctedDays / 30.4375;
      const chronoAgeParts = birthDate && measurementDate && chronoDays >= 0
        ? getCalendarAgeParts(birthDate, measurementDate)
        : { months: 0, days: 0 };
      const correctedAgeParts = dueDate && measurementDate && correctedDays >= 0
        ? getCalendarAgeParts(dueDate, measurementDate)
        : { months: 0, days: 0 };

      let correctedText = '';
      if (dueDate && correctedDays < 0) {
        const remainingWeeks = Math.ceil(Math.abs(correctedDays) / 7);
        correctedText = `尚未滿預產期 (差約 ${remainingWeeks} 週)`;
      } else if (correctedMonths > 24) {
        correctedText = '已滿 2 歲（建議參考常規兒童生長曲線）';
      } else {
        correctedText = `矯正 ${correctedAgeParts.months} 個月 ${correctedAgeParts.days} 天`;
      }

      return {
        measurementStr: measurementClean,
        measurementDate,
        chronoDays,
        chronoMonths,
        correctedDays,
        correctedMonths,
        chronoText: `實際 ${chronoAgeParts.months} 個月 ${chronoAgeParts.days} 天`,
        correctedText,
        isSet: !!birthDate && !!dueDate,
        inconsistent: typeof chronoDays === 'number' && typeof correctedDays === 'number' && chronoDays < correctedDays
      };
    };

    const calculateAges = (birthDateStr, dueDateStr) => {
      if (!birthDateStr || !dueDateStr) {
        return {
          chronoText: '出生日期未設定',
          correctedText: '請點擊「自訂/修改」設定生日與預產期',
          chronoMonths: 0,
          correctedMonths: 0,
          isSet: false
        };
      }

      const todayStr = getLocalDateString();
      const ages = getAgesForDate(todayStr, birthDateStr, dueDateStr);
      return {
        chronoText: ages.chronoText,
        correctedText: ages.correctedText,
        chronoMonths: ages.chronoMonths,
        correctedMonths: ages.correctedMonths,
        isSet: true
      };
    };

    const getAgeInDaysFromDates = (measurementDateStr, baseDateStr) => {
      const cleanM = sanitizeDateStr(measurementDateStr);
      const cleanBase = baseDateStr ? sanitizeDateStr(baseDateStr) : cleanM;
      const mDate = parseDateOnly(cleanM);
      const baseDate = parseDateOnly(cleanBase);
      if (!mDate || !baseDate) return 0;
      return Math.floor((mDate - baseDate) / (1000 * 60 * 60 * 24));
    };

    const getAgeInMonthsFromDates = (measurementDateStr, baseDateStr) => {
      return getAgeInDaysFromDates(measurementDateStr, baseDateStr) / 30.4375;
    };

    const getCorrectedAgeAtDate = (measurementDateStr, birthDateStr, dueDateStr) => {
      const ages = getAgesForDate(measurementDateStr, birthDateStr, dueDateStr);
      return ages.correctedMonths;
    };

    const getChronoAgeAtDate = (measurementDateStr, birthDateStr) => {
      const ages = getAgesForDate(measurementDateStr, birthDateStr, null);
      return ages.chronoMonths;
    };

    const PretermGrowthChart = ({ metric, gender, babyInfo, growthHistory, onAddGrowthRecord, onUpdateGrowthRecord, onDeleteGrowthRecord, onToggleGrowthRecordPlot, showPercentiles, setShowPercentiles, showZeroBaseline, setShowZeroBaseline, useChronoAxis, setUseChronoAxis, showToast, requestUnsavedChangeConfirmation }) => {
      const [showRecordModal, setShowRecordModal] = React.useState(false);
      const [editingRecordId, setEditingRecordId] = React.useState(null);
      const [pendingDuplicateGrowthRecord, setPendingDuplicateGrowthRecord] = React.useState(null);
      const [pendingGrowthDateWarning, setPendingGrowthDateWarning] = React.useState(null);
      const [recDate, setRecDate] = React.useState(getLocalDateString());
      const [recTime, setRecTime] = React.useState('');
      const [recWeight, setRecWeight] = React.useState(babyInfo.currentWeight || '');
      const [recHeight, setRecHeight] = React.useState(babyInfo.currentHeight || '');
      const [recHead, setRecHead] = React.useState(babyInfo.currentHead || '');
      const [recNotes, setRecNotes] = React.useState('');
      const growthRecordInitialDraftRef = React.useRef(null);
      const getGrowthRecordDraft = () => ({
        date: recDate,
        time: recTime,
        weight: recWeight,
        height: recHeight,
        head: recHead,
        notes: recNotes
      });
      const hasGrowthRecordDraftChanges = () => {
        const initialDraft = growthRecordInitialDraftRef.current;
        if (!initialDraft) return false;
        return Object.keys(initialDraft).some(key => (
          String(getGrowthRecordDraft()[key] ?? '') !== String(initialDraft[key] ?? '')
        ));
      };
      const closeGrowthRecordModal = () => {
        setShowRecordModal(false);
        setEditingRecordId(null);
        growthRecordInitialDraftRef.current = null;
      };
      const requestCloseGrowthRecordModal = () => {
        if (hasGrowthRecordDraftChanges()) {
          requestUnsavedChangeConfirmation(
            closeGrowthRecordModal,
            '放棄後會清除這次尚未儲存的生長測量紀錄，已儲存的紀錄不受影響。要繼續編輯嗎？'
          );
          return;
        }
        closeGrowthRecordModal();
      };
      const [recNotesHeight, setRecNotesHeight] = React.useState(72);
      const recNotesResizeRef = React.useRef(null);
      const handleRecNotesResizeStart = event => {
        if (event.currentTarget.setPointerCapture) event.currentTarget.setPointerCapture(event.pointerId);
        recNotesResizeRef.current = {
          pointerId: event.pointerId,
          startY: event.clientY,
          startHeight: recNotesHeight
        };
      };
      const handleRecNotesResizeMove = event => {
        const resize = recNotesResizeRef.current;
        if (!resize || resize.pointerId !== event.pointerId) return;
        setRecNotesHeight(Math.max(56, Math.min(360, resize.startHeight + event.clientY - resize.startY)));
      };
      const handleRecNotesResizeEnd = event => {
        if (recNotesResizeRef.current?.pointerId === event.pointerId) {
          recNotesResizeRef.current = null;
        }
      };
      const handleRecNotesResizeKeyDown = event => {
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
        event.preventDefault();
        const heightChange = event.key === 'ArrowUp' ? -16 : 16;
        setRecNotesHeight(height => Math.max(56, Math.min(360, height + heightChange)));
      };

      const metricConfig = {
        weight: { label: '體重', unit: 'kg', minY: GrowthChartScale.METRIC_DOMAINS.weight.min, maxY: GrowthChartScale.METRIC_DOMAINS.weight.max, yTicks: [0, 2, 4, 6, 8, 10, 12, 14, 16] },
        height: { label: '身長', unit: 'cm', minY: 35, maxY: 95, yTicks: [35, 45, 55, 65, 75, 85, 95] },
        head: { label: '頭圍', unit: 'cm', minY: 25, maxY: 52, yTicks: [25, 30, 35, 40, 45, 50] },
      }[metric];

      const refData = (WHO_GROWTH_DATA[gender] || WHO_GROWTH_DATA.boy)[metric];

      const width = 600;
      const height = 340;
      const padding = { top: 25, right: 35, bottom: 55, left: 45 };

      const MS_PER_DAY = 1000 * 60 * 60 * 24;
      const normalizeMetricValue = (value, metricName = metric) => {
        const parsedValue = parseFloat(value);
        if (isNaN(parsedValue)) return null;
        // some weight entries were stored in grams; convert large numbers to kg
        return metricName === 'weight' && parsedValue > 30 ? parsedValue / 1000 : parsedValue;
      };
      const babyPoints = growthHistory.filter(item => item.plotOnChart !== false).map(item => {
        // parse numeric value; if empty or invalid, skip plotting
        const val = normalizeMetricValue(item[metric]);
        if (val === null) return null;

        // Parse dates explicitly to avoid sanitize fallback to "today"
        const measurementStr = sanitizeDateStr(item.date);
        const measurementDate = parseDateOnly(measurementStr);

        const birthStr = babyInfo.birthDate ? sanitizeDateStr(babyInfo.birthDate) : null;
        const dueStr = babyInfo.dueDate ? sanitizeDateStr(babyInfo.dueDate) : null;
        const birthDate = birthStr ? parseDateOnly(birthStr) : null;
        const dueDate = dueStr ? parseDateOnly(dueStr) : null;

        if (!measurementDate) return null; // invalid measurement date

        // Use centralized helper to compute ages for this measurement date
        const ages = getAgesForDate(measurementStr, babyInfo.birthDate, babyInfo.dueDate);
        const chronoAgeDays = ages.chronoDays;
        const correctedAgeDays = ages.correctedDays;
        const chronoAgeM = ages.chronoMonths;
        const correctedAgeM = ages.correctedMonths;

        if (ages.inconsistent) {
          // Log inconsistency but DO NOT swap values; keep computed results and surface warning in console
          console.warn('Age inconsistency detected for measurement', measurementStr, '— chronoDays < correctedDays. Please verify birthDate/dueDate inputs.');
        }

        const targetAgeDays = useChronoAxis ? chronoAgeDays : correctedAgeDays;
        const targetAgeM = targetAgeDays / 30.4375;

        return {
          id: item.id,
          date: measurementStr,
          correctedMonths: correctedAgeM,
          chronoMonths: chronoAgeM,
          correctedDays: correctedAgeDays,
          chronoDays: chronoAgeDays,
          plotMonths: targetAgeM,
          value: val,
          isOver2Years: targetAgeM > 24
        };
      }).filter(p => p !== null && !isNaN(p.value));
      const hasNegativeAgePoints = babyPoints.some(point => point.plotMonths < 0);
      const canShowPercentiles = !useChronoAxis && Boolean(babyInfo.dueDate);

      const babyMonths = babyPoints.map(p => p.plotMonths);
      const minBabyMonth = babyMonths.length > 0 ? Math.min(...babyMonths) : 0;
      const maxBabyMonth = babyMonths.length > 0 ? Math.max(...babyMonths) : 12;

      const minX = Math.min(-2, Math.floor(minBabyMonth - 0.5));
      const maxX = GrowthChartScale.getGrowthChartMaxMonth(maxBabyMonth);

      const xScale = (month) => padding.left + ((month - minX) / (maxX - minX)) * (width - padding.left - padding.right);
      const yScale = (val) => GrowthChartScale.mapValueToY(val, { min: metricConfig.minY, max: metricConfig.maxY }, height, padding);

      // Determine whether the 0-month baseline (出生 or 預產期) is within the plotted X range
      const zeroInRange = 0 >= minX && 0 <= maxX;
      const zeroX = xScale(0);

      babyPoints.forEach(p => {
        p.x = xScale(p.plotMonths);
        p.y = yScale(p.value);
      });

      // Debug enable check: show debug button only when ?debug=true or localStorage.debug === 'true'
      let debugEnabled = false;
      try {
        if (typeof window !== 'undefined') {
          const qp = new URLSearchParams(window.location.search);
          debugEnabled = qp.get('debug') === 'true' || localStorage.getItem('debug') === 'true';
        }
      } catch (e) {
        debugEnabled = false;
      }

      // Prepare debug rows for optional manual export (button-triggered)
      const debugRows = babyPoints.map(p => ({
        Date: p.date,
        'Chrono Days': p.chronoDays,
        'Chrono Months': Number(p.chronoMonths.toFixed(3)),
        'Corrected Days': p.correctedDays,
        'Corrected Months': Number(p.correctedMonths.toFixed(3)),
        'Plot Months': Number(p.plotMonths.toFixed(3)),
        'Pixel X': Number(p.x.toFixed(1))
      }));

      babyPoints.sort((a, b) => a.plotMonths - b.plotMonths);
      const dateLabelLaneEnds = [];
      babyPoints.forEach(point => {
        const labelLeft = point.x - 28;
        let lane = dateLabelLaneEnds.findIndex(labelRight => labelLeft >= labelRight + 4);
        if (lane < 0) lane = dateLabelLaneEnds.length;
        dateLabelLaneEnds[lane] = point.x + 28;
        point.dateLabelLane = lane;
      });

      const percentileIndices = [1, 2, 3, 4, 5];
      const percentileLabels = ['3%', '15%', '50%', '85%', '97%'];
      const percentileColors = ['#cbd5e1', '#94a3b8', '#3b82f6', '#94a3b8', '#cbd5e1'];

      const monthTicks = [];
      for (let m = minX; m <= maxX; m += 1) {
        monthTicks.push(m);
      }
      if (monthTicks[monthTicks.length - 1] !== maxX) {
        monthTicks.push(maxX);
      }

      const handleSaveNewGrowthRecord = newRecord => {
        const enteredWeight = Number.parseFloat(newRecord.weight);
        const measurementDate = parseDateOnly(newRecord.date);
        if (Number.isFinite(enteredWeight) && measurementDate) {
          const measurementDay = Date.UTC(
            measurementDate.getFullYear(),
            measurementDate.getMonth(),
            measurementDate.getDate()
          ) / MS_PER_DAY;
          const previousWeightRecord = growthHistory
            .map(record => {
              const recordDate = parseDateOnly(record.date);
              const weight = normalizeMetricValue(record.weight, 'weight');
              return {
                date: record.date,
                day: recordDate
                  ? Date.UTC(recordDate.getFullYear(), recordDate.getMonth(), recordDate.getDate()) / MS_PER_DAY
                  : null,
                weight
              };
            })
            .filter(record => record.day !== null && record.day <= measurementDay && record.weight !== null)
            .sort((a, b) => b.day - a.day)[0];

          if (previousWeightRecord) {
            const daysSincePrevious = measurementDay - previousWeightRecord.day;
            if (daysSincePrevious < 7 && Math.abs(enteredWeight - previousWeightRecord.weight) > 0.5) {
              const shouldContinue = window.confirm(
                `本次輸入與前次體重紀錄差距較大，請確認數值與單位是否正確。\n\n前次紀錄：${previousWeightRecord.date}，${previousWeightRecord.weight.toFixed(2)} kg\n本次輸入：${newRecord.date}，${newRecord.weight} kg\n\n仍要儲存嗎？`
              );
              if (!shouldContinue) return;
            }
          }

          const shouldStopForMeasurementWarning = [
            { field: 'height', label: '身長', threshold: 2 },
            { field: 'head', label: '頭圍', threshold: 1 }
          ].some(({ field, label, threshold }) => {
            const enteredValue = Number.parseFloat(newRecord[field]);
            if (!Number.isFinite(enteredValue)) return false;

            const previousRecord = growthHistory
              .map(record => {
                const recordDate = parseDateOnly(record.date);
                const value = Number.parseFloat(record[field]);
                return {
                  date: record.date,
                  day: recordDate
                    ? Date.UTC(recordDate.getFullYear(), recordDate.getMonth(), recordDate.getDate()) / MS_PER_DAY
                    : null,
                  value: Number.isFinite(value) ? value : null
                };
              })
              .filter(record => record.day !== null && record.day <= measurementDay && record.value !== null)
              .sort((a, b) => b.day - a.day)[0];

            if (!previousRecord) return false;

            const daysSincePrevious = measurementDay - previousRecord.day;
            if (daysSincePrevious >= 7 || Math.abs(enteredValue - previousRecord.value) <= threshold) {
              return false;
            }

            return !window.confirm(
              `本次輸入與前次${label}紀錄差距較大，請確認數值與量測方式是否正確。\n\n前次紀錄：${previousRecord.date}，${previousRecord.value} cm\n本次輸入：${newRecord.date}，${newRecord[field]} cm\n\n仍要儲存嗎？`
            );
          });
          if (shouldStopForMeasurementWarning) return;
        }

        onAddGrowthRecord({
          ...newRecord,
          date: newRecord.date,
          plotOnChart: window.confirm('是否要將這筆測量資料繪製在生長圖表上？')
        });
        setShowRecordModal(false);
        growthRecordInitialDraftRef.current = null;
      };

      const processGrowthRecordSubmission = (skipDateWarning = false) => {
        if (!recDate) return;

        const selectedDate = parseDateOnly(recDate);
        const selectedDateStr = selectedDate ? getLocalDateString(selectedDate) : null;
        const todayDateStr = getLocalDateString();
        const cleanDate = selectedDateStr && selectedDateStr > todayDateStr
          ? selectedDateStr
          : sanitizeDateStr(recDate);
        if (!skipDateWarning) {
          const dateToCheck = selectedDateStr || cleanDate;
          const birthDate = babyInfo.birthDate ? parseDateOnly(babyInfo.birthDate) : null;
          const birthDateStr = birthDate ? getLocalDateString(birthDate) : null;
          let dateWarning = null;

          if (dateToCheck > todayDateStr) {
            dateWarning = `測量日期 ${dateToCheck} 晚於今天（${todayDateStr}），請確認日期是否正確。`;
          } else if (birthDateStr && dateToCheck < birthDateStr) {
            dateWarning = `測量日期 ${dateToCheck} 早於寶寶出生日（${birthDateStr}），請確認日期是否正確。`;
          }

          if (dateWarning) {
            setPendingGrowthDateWarning(dateWarning);
            return;
          }
        }

        if (editingRecordId !== null) {
          const editingRecord = growthHistory.find(item => item.id === editingRecordId);
          if (!editingRecord) return;
          onUpdateGrowthRecord({
            ...editingRecord,
            date: cleanDate,
            time: recTime,
            weight: recWeight,
            height: recHeight,
            head: recHead,
            notes: recNotes.trim()
          });
          setEditingRecordId(null);
          setShowRecordModal(false);
          growthRecordInitialDraftRef.current = null;
          return;
        }

        const newRecord = {
          id: Date.now(),
          date: cleanDate,
          time: recTime,
          weight: recWeight,
          height: recHeight,
          head: recHead,
          notes: recNotes.trim()
        };
        const enteredMeasurementFields = ['weight', 'height', 'head']
          .filter(field => newRecord[field] !== '' && newRecord[field] !== null && typeof newRecord[field] !== 'undefined');
        const duplicateRecords = growthHistory.filter(record => (
          record.date === cleanDate
          && enteredMeasurementFields.some(field => (
            record[field] !== '' && record[field] !== null && typeof record[field] !== 'undefined'
          ))
        ));

        if (duplicateRecords.length > 0) {
          setPendingDuplicateGrowthRecord({ record: newRecord, duplicates: duplicateRecords });
          return;
        }

        handleSaveNewGrowthRecord(newRecord);
      };

      const handleFormSubmit = (e) => {
        e.preventDefault();
        processGrowthRecordSubmission();
      };

      const handleSetRecordDateTimeToNow = () => {
        const now = new Date();
        const pad = (value) => String(value).padStart(2, '0');
        setRecDate(getLocalDateString(now));
        setRecTime(`${pad(now.getHours())}:${pad(now.getMinutes())}`);
      };

      return (
        <div className="space-y-3">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 leading-relaxed flex flex-col gap-2 shadow-sm sm:flex-row sm:items-start">
            <div className="flex items-start gap-2 flex-1 min-w-0">
              <div className="flex-1 min-w-0">
                <span className="font-bold block text-amber-800">⚡️ 生長曲線設定：</span>
                <span className="block">預設以【預產期】為 0 個月對齊矯正月齡（亦稱矯正年齡）；如需查看實際出生月齡，可點擊上方按鈕切換觀看。</span>
                {useChronoAxis && (
                  <span className="block text-amber-700 font-bold">⚠️ 實際月齡模式僅供月齡趨勢查看，不作 WHO 百分位判讀。</span>
                )}
                {!useChronoAxis && (
                  <span className="block text-amber-700 font-bold">⚠️ 矯正月齡模式較適合早產兒生長趨勢參考；百分位結果僅供參考，實際判讀請諮詢兒科或新生兒科醫師。</span>
                )}
                {!useChronoAxis && !babyInfo.dueDate && (
                  <span className="block text-amber-700 font-bold">⚠️ 尚未設定預產期，無法以矯正月齡判讀 WHO 百分位曲線。</span>
                )}
                {!useChronoAxis && babyInfo.dueDate && hasNegativeAgePoints && (
                  <span className="block text-amber-700 font-bold">⚠️ WHO 參考曲線以足月出生嬰兒為參考；早產兒圖表以預產期作為矯正月齡 0 個月。預產期前的測量點僅供趨勢查看，不提供 WHO 百分位判讀；請由醫療團隊使用適合早產兒的生長曲線評估。</span>
                )}
              </div>
            </div>
            <button
              onClick={() => {
                const nextUseChronoAxis = !useChronoAxis;
                const saved = setUseChronoAxis(nextUseChronoAxis);
                showToast(saved
                  ? nextUseChronoAxis
                    ? '✅ 生長曲線已改以實際月齡顯示；此模式僅供趨勢查看，不作 WHO 百分位判讀。'
                    : '✅ 生長曲線已改以矯正月齡顯示；百分位結果僅供參考，請諮詢醫師判讀。'
                  : '⚠️ 月齡模式已切換，但設定無法儲存。');
              }}
              className="w-full px-2.5 py-2 bg-amber-200 hover:bg-amber-300 text-amber-900 rounded-lg text-[11px] sm:text-xs font-bold transition-colors border border-amber-300 shadow-sm sm:w-auto"
              title={useChronoAxis ? '目前顯示：實際月齡。點擊切換為 矯正月齡。' : '目前顯示：矯正月齡。點擊切換為 實際月齡。'}
            >
              {useChronoAxis ? '顯示：實際月齡（點擊切換為 矯正月齡）' : '顯示：矯正月齡（點擊切換為 實際月齡）'}
            </button>
          </div>

          <div className="relative bg-white rounded-2xl border p-3 shadow-inner overflow-hidden">
            <div className="flex flex-col gap-2 mb-2 px-1 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5 flex-wrap">
                <span>{gender === 'boy' ? '👦 男寶' : '👧 女寶'} WHO {metricConfig.label}生長曲線圖</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    if (!canShowPercentiles) {
                      showToast('⚠️ WHO 百分位曲線僅適用於已設定預產期的矯正月齡模式');
                      return;
                    }
                    const nextShowPercentiles = !showPercentiles;
                    const saved = setShowPercentiles(nextShowPercentiles);
                    showToast(saved
                      ? `✅ 百分位曲線已${nextShowPercentiles ? '顯示' : '隱藏'}`
                      : '⚠️ 百分位曲線已切換，但設定無法儲存。');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold flex items-center gap-1.5 transition-colors border shadow-sm ${
                    showPercentiles && canShowPercentiles
                      ? 'bg-amber-100 border-amber-300 text-amber-900 hover:bg-amber-200'
                      : 'bg-slate-100 border-slate-300 text-slate-500 hover:bg-slate-200'
                  }`}
                  title={canShowPercentiles ? '切換顯示/隱藏背景 WHO 百分位參考虛線' : 'WHO 百分位曲線僅適用於已設定預產期的矯正月齡模式'}
                >
                  <span className={`w-2 h-2 rounded-full ${showPercentiles && canShowPercentiles ? 'bg-amber-500' : 'bg-slate-400'}`}></span>
                  <span className="whitespace-nowrap">{canShowPercentiles ? `百分位曲線：${showPercentiles ? '顯示' : '隱藏'}` : '百分位曲線：矯正月齡限定'}</span>
                </button>
                <button
                  onClick={() => {
                    const nextShowZeroBaseline = !showZeroBaseline;
                    const saved = setShowZeroBaseline(nextShowZeroBaseline);
                    showToast(saved
                      ? `✅ 基準線已${nextShowZeroBaseline ? '顯示' : '隱藏'}`
                      : '⚠️ 基準線已切換，但設定無法儲存。');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold flex items-center gap-1.5 transition-colors border shadow-sm ${
                    showZeroBaseline
                      ? 'bg-amber-100 border-amber-300 text-amber-900 hover:bg-amber-200'
                      : 'bg-slate-100 border-slate-300 text-slate-500 hover:bg-slate-200'
                  }`}
                  title="切換顯示/隱藏 0 個月基準線與標示"
                >
                  <span className={`w-2 h-2 rounded-full ${showZeroBaseline ? 'bg-amber-500' : 'bg-slate-400'}`}></span>
                  <span className="whitespace-nowrap">基準線：{showZeroBaseline ? '顯示' : '隱藏'}</span>
                </button>
                {debugEnabled && (
                  <button
                    onClick={() => {
                      try {
                        console.groupCollapsed(`PretermGrowthChart Debug - X axis = ${useChronoAxis ? 'Chronological (實際)' : 'Corrected (矯正)'} mode`);
                        console.table(debugRows);
                        console.groupEnd();
                      } catch (e) {}
                    }}
                    className="px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 transition-colors"
                    title="在 Console 中輸出 Debug 表格（只於按下時執行）"
                  >
                    <span>輸出 Debug</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    const date = getLocalDateString();
                    setEditingRecordId(null);
                    setRecDate(date);
                    setRecTime('');
                    setRecWeight(babyInfo.currentWeight || '');
                    setRecHeight(babyInfo.currentHeight || '');
                    setRecHead(babyInfo.currentHead || '');
                    setRecNotes('');
                    growthRecordInitialDraftRef.current = {
                      date,
                      time: '',
                      weight: babyInfo.currentWeight || '',
                      height: babyInfo.currentHeight || '',
                      head: babyInfo.currentHead || '',
                      notes: ''
                    };
                    setShowRecordModal(true);
                  }}
                  className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[11px] sm:text-xs font-bold flex items-center gap-1 shadow-sm transition-colors"
                >
                  <Icon name="plus" className="w-3.5 h-3.5" />
                  <span className="whitespace-nowrap">新增測量點</span>
                </button>
              </div>
            </div>

            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto text-xs select-none">
              {metricConfig.yTicks.map((yVal) => (
                <g key={`y-${yVal}`}>
                  <line x1={padding.left} y1={yScale(yVal)} x2={width - padding.right} y2={yScale(yVal)} stroke="#f1f5f9" strokeWidth="1" />
                  <text x={padding.left - 6} y={yScale(yVal) + 4} textAnchor="end" className="fill-slate-500 font-mono text-[9px] font-medium">{yVal}</text>
                </g>
              ))}

              {monthTicks.map((mVal) => {
                const xPos = xScale(mVal);
                const isZero = mVal === 0;
                const emphasizeZero = isZero && showZeroBaseline;
                return (
                  <g key={`x-${mVal}`}>
                    <line x1={xPos} y1={padding.top} x2={xPos} y2={height - padding.bottom} stroke={emphasizeZero ? "#f59e0b" : "#f1f5f9"} strokeWidth={emphasizeZero ? "2" : "1"} strokeDasharray={emphasizeZero ? "3,3" : "none"} />
                    <line x1={xPos} y1={height - padding.bottom} x2={xPos} y2={height - padding.bottom + 5} stroke={emphasizeZero ? "#d97706" : "#cbd5e1"} strokeWidth={emphasizeZero ? "2" : "1"} />
                    <text x={xPos} y={height - padding.bottom + 17} textAnchor="middle" className={`font-mono text-[9px] ${emphasizeZero ? 'fill-amber-600 font-extrabold text-[10px]' : 'fill-slate-500 font-medium'}`}>
                      {mVal >= 0 ? mVal : ''}
                    </text>
                  </g>
                );
              })}

              {/* Emphasize the 0-month baseline (出生/預產期) with a prominent reference line and labels */}
              {zeroInRange && showZeroBaseline && (
                <g key="zero-ref">
                  <line x1={zeroX} y1={padding.top} x2={zeroX} y2={height - padding.bottom} stroke="#d97706" strokeWidth="3" strokeDasharray="6,3" opacity="0.95" />
                  <circle cx={zeroX} cy={height - padding.bottom} r="5" className="fill-amber-600 stroke-white stroke-1" />
                  <text x={zeroX} y={padding.top - 6} textAnchor="middle" className="fill-amber-700 font-bold text-[10px]">基準 0 個月</text>
                </g>
              )}

              <line x1={padding.left} y1={height - padding.bottom} x2={width - padding.right} y2={height - padding.bottom} stroke="#94a3b8" strokeWidth="1.5" />
              <text x={width - padding.right} y={padding.top - 8} textAnchor="end" className="fill-slate-600 font-bold text-[10px]">
                X 軸：{useChronoAxis ? '實際月齡' : '矯正月齡'}（月）
              </text>
              <text x={12} y={height / 2} textAnchor="middle" transform={`rotate(-90 12 ${height / 2})`} className="fill-slate-600 font-bold text-[10px]">
                Y 軸：{metricConfig.label}（{metricConfig.unit}）
              </text>

              {showPercentiles && canShowPercentiles && percentileIndices.map((pIndex, i) => {
                const pathD = refData.map((d, idx) => `${idx === 0 ? 'M' : 'L'} ${xScale(d[0])} ${yScale(d[pIndex])}`).join(' ');
                const lastPt = refData[refData.length - 1];
                return (
                  <g key={`p-${i}`}>
                    <path d={pathD} fill="none" stroke={percentileColors[i]} strokeWidth={pIndex === 3 ? "2" : "1"} strokeDasharray={pIndex === 3 ? "none" : "2,2"} />
                    {lastPt[0] <= maxX && (
                      <text x={xScale(lastPt[0]) + 4} y={yScale(lastPt[pIndex]) + 3} className="fill-slate-400 text-[8px] font-bold">{percentileLabels[i]}</text>
                    )}
                  </g>
                );
              })}

              {babyPoints.map((p, i) => {
                const ages = getAgesForDate(p.date, babyInfo.birthDate, babyInfo.dueDate);
                const chartAgeDays = useChronoAxis ? ages.chronoDays : ages.correctedDays;
                const calendarAgeText = useChronoAxis || !babyInfo.dueDate ? ages.chronoText : ages.correctedText;
                const labelText = Math.abs(chartAgeDays) > 24 * 30.4375
                  || chartAgeDays < 0
                  ? formatAgeText(chartAgeDays, useChronoAxis ? '實際' : '矯正', true)
                  : calendarAgeText;
                const compactLabel = labelText
                  .replace(/^矯正\s*/, '')
                  .replace(/^實際\s*/, '')
                  .replace(/個月/g, '月')
                  .replace(/天/g, '天');
                // Move the small orange date label above the bottom axis to avoid overlapping ticks
                const labelY = height - padding.bottom - 10 - p.dateLabelLane * 16;
                const labelRectX = p.x - 28;
                const labelRectWidth = 56;

                return (
                  <g key={`vline-${p.id || i}`}>
                    <line x1={p.x} y1={p.y} x2={p.x} y2={height - padding.bottom} stroke="#f59e0b" strokeWidth="2" strokeDasharray="3,3" />
                    <circle cx={p.x} cy={height - padding.bottom} r="4" className="fill-amber-500 stroke-white stroke-2" />
                    <rect x={labelRectX} y={labelY - 9} width={labelRectWidth} height="13" rx="4" className="fill-amber-500 shadow-sm" />
                    <text x={p.x} y={labelY - 1} textAnchor="middle" className="fill-white font-extrabold text-[7.5px] font-mono">{compactLabel}</text>
                  </g>
                );
              })}

              {babyPoints.length > 1 && (
                <path d={babyPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
              )}

              {babyPoints.map((p, i) => (
                <g key={`pt-${p.id || i}`} className="group cursor-pointer">
                  <circle cx={p.x} cy={p.y} r="7" className="fill-amber-500 stroke-white stroke-2 shadow-lg hover:r-9 transition-all" />
                  <rect x={p.x - 26} y={p.y - 22} width="52" height="15" rx="4" className="fill-slate-900/80 shadow" />
                  <text x={p.x} y={p.y - 11} textAnchor="middle" className="fill-amber-300 font-extrabold text-[10px]">{p.value} {metricConfig.unit}</text>
                </g>
              ))}

              <text x={width / 2} y={height - 8} textAnchor="middle" className="fill-amber-700 text-[11px] font-bold">
                {useChronoAxis ? '實際出生月齡刻度' : '矯正月齡刻度（以預產期為 0 個月對齊 X 軸）'}
              </text>
            </svg>

            {babyPoints.length === 0 && (
              <div className="p-3 text-center text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl my-2">
                ⚠️ 目前歷史列表中無【{metricConfig.label}】數據點，點擊上方「新增測量點」登記{metricConfig.label}。
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border p-3 shadow-sm space-y-2">
            <h4 className="font-bold text-xs text-slate-700 flex justify-between items-center">
              <span>歷史測量列表</span>
              <span className="text-[11px] text-slate-400 font-normal">共 {growthHistory.length} 筆紀錄</span>
            </h4>
            {growthHistory.length === 0 ? (
              <div className="p-3 text-center text-xs text-slate-400 border rounded-xl bg-slate-50">
                尚無紀錄，點擊上方「新增測量點」登記身高、體重與頭圍。
              </div>
            ) : (
              <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1 text-xs">
                {growthHistory.map((rec) => {
                  const cleanDate = sanitizeDateStr(rec.date);
                  const ages = getAgesForDate(cleanDate, babyInfo.birthDate, babyInfo.dueDate);

                  return (
                    <div key={rec.id} className="p-2 border rounded-xl flex items-center justify-between bg-slate-50/70 hover:bg-amber-50/50 transition-colors">
                      <div>
                        <div className="font-bold text-slate-800 flex items-center gap-2">
                          <span>{cleanDate}{rec.time ? ` ${rec.time}` : ''}</span>
                          <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-bold">
                            {ages.isSet ? `${ages.correctedText} / ${ages.chronoText}` : '尚未設定生日與預產期'}
                          </span>
                          {ages.inconsistent && (
                            <span className="ml-2 inline-flex items-center gap-1 text-red-600 font-bold text-[11px]">
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M21 12A9 9 0 1 1 3 12a9 9 0 0 1 18 0z"/></svg>
                              資料異常
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 space-x-2">
                          {rec.weight && <span>體重: <b className="text-slate-700">{normalizeMetricValue(rec.weight, 'weight') ?? rec.weight} kg</b></span>}
                          {rec.height && <span>身長: <b className="text-slate-700">{rec.height} cm</b></span>}
                          {rec.head && <span>頭圍: <b className="text-slate-700">{rec.head} cm</b></span>}
                        </div>
                        {rec.notes && <div className="text-[11px] text-slate-500 mt-1 whitespace-pre-wrap">備註：{rec.notes}</div>}
                      </div>
                      <button
                        onClick={() => {
                          setEditingRecordId(rec.id);
                          const draft = {
                            date: cleanDate,
                            time: rec.time || '',
                            weight: rec.weight || '',
                            height: rec.height || '',
                            head: rec.head || '',
                            notes: rec.notes || ''
                          };
                          setRecDate(draft.date);
                          setRecTime(draft.time);
                          setRecWeight(draft.weight);
                          setRecHeight(draft.height);
                          setRecHead(draft.head);
                          setRecNotes(draft.notes);
                          growthRecordInitialDraftRef.current = draft;
                          setShowRecordModal(true);
                        }}
                        className="p-1 text-slate-400 hover:text-amber-600 transition-colors"
                        title="編輯紀錄"
                        aria-label="編輯紀錄"
                      >
                        <Icon name="edit" className="w-4 h-4" />
                      </button>
                      <button onClick={() => onToggleGrowthRecordPlot(rec.id)} className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors ${rec.plotOnChart === false ? 'bg-slate-200 text-slate-500' : 'bg-amber-100 text-amber-700'}`} title={rec.plotOnChart === false ? '繪製此測量點' : '隱藏此測量點'}>
                        {rec.plotOnChart === false ? '繪製此點' : '隱藏此點'}
                      </button>
                      <button onClick={() => onDeleteGrowthRecord(rec.id)} className="p-1 text-slate-400 hover:text-red-500 transition-colors" title="刪除紀錄">
                        <Icon name="trash" className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {showRecordModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="w-full max-w-sm p-5 rounded-2xl border shadow-xl bg-white space-y-3 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-bold text-sm text-amber-700">{editingRecordId !== null ? '編輯生長數據紀錄' : '新增生長數據紀錄'}</h3>
                  <button type="button" onClick={requestCloseGrowthRecordModal} aria-label="關閉生長測量視窗" className="text-slate-400 hover:text-slate-600">
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>
                <form onSubmit={handleFormSubmit} className="space-y-3 text-xs">
                  <div>
                    <div className="flex flex-wrap items-center justify-between mb-1">
                      <label className="font-bold">測量日期</label>
                      <button
                        type="button"
                        onClick={handleSetRecordDateTimeToNow}
                        className="text-amber-600 hover:text-amber-800 font-bold"
                        title="將日期與時間更新為目前時間，儲存後才會套用"
                      >
                        設為現在
                      </button>
                    </div>
                    <input
                      type="date"
                      required
                      min="2020-01-01"
                      max="2030-12-31"
                      value={recDate}
                      onChange={(e) => setRecDate(e.target.value)}
                      className="w-full p-2 border rounded-xl"
                    />
                    {babyInfo.dueDate && (
                      <div className="text-[11px] text-amber-600 mt-1 font-medium">
                        對應矯正月齡：{getAgesForDate(recDate, babyInfo.birthDate, babyInfo.dueDate).correctedText}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="font-bold block mb-1">測量時間（選填）</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="例如：15:38"
                      pattern="(?:[01][0-9]|2[0-3]):[0-5][0-9]"
                      title="請輸入 24 小時制時間，例如 15:38"
                      value={recTime}
                      onChange={(e) => setRecTime(e.target.value)}
                      className="w-full p-2 border rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="font-bold block mb-1">體重(kg)</label>
                      <input type="number" min="0" step="0.01" placeholder="3.2" value={recWeight} onChange={(e) => setRecWeight(e.target.value !== '' && Number(e.target.value) < 0 ? '0' : e.target.value)} className="w-full p-2 border rounded-xl" />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">身長(cm)</label>
                      <input type="number" min="0" step="0.1" placeholder="48" value={recHeight} onChange={(e) => setRecHeight(e.target.value !== '' && Number(e.target.value) < 0 ? '0' : e.target.value)} className="w-full p-2 border rounded-xl" />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">頭圍(cm)</label>
                      <input type="number" min="0" step="0.1" placeholder="34" value={recHead} onChange={(e) => setRecHead(e.target.value !== '' && Number(e.target.value) < 0 ? '0' : e.target.value)} className="w-full p-2 border rounded-xl" />
                    </div>
                  </div>
                  <div>
                    <label className="font-bold block mb-1">備註（選填）</label>
                    <textarea
                      rows={2}
                      value={recNotes}
                      onChange={(e) => setRecNotes(e.target.value)}
                      style={{ height: `${recNotesHeight}px` }}
                      className="w-full p-2 border rounded-xl resize-y"
                    />
                    <button
                      type="button"
                      aria-label="拖曳調整測量備註欄位高度"
                      title="拖曳調整高度"
                      onPointerDown={handleRecNotesResizeStart}
                      onPointerMove={handleRecNotesResizeMove}
                      onPointerUp={handleRecNotesResizeEnd}
                      onPointerCancel={handleRecNotesResizeEnd}
                      onLostPointerCapture={handleRecNotesResizeEnd}
                      onKeyDown={handleRecNotesResizeKeyDown}
                      className="w-full flex items-center justify-center py-2"
                      style={{ touchAction: 'none', minHeight: '44px', cursor: 'ns-resize' }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button type="button" onClick={requestCloseGrowthRecordModal} className="flex-1 py-2 text-xs border rounded-xl text-slate-500 font-bold">取消</button>
                    <button type="submit" className="flex-1 py-2 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md">{editingRecordId !== null ? '儲存修改' : '儲存數據'}</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {pendingGrowthDateWarning && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="growth-record-date-warning-title"
                className="w-full max-w-sm p-5 rounded-2xl border shadow-xl bg-white space-y-3"
              >
                <h3 id="growth-record-date-warning-title" className="font-bold text-sm text-amber-700">
                  測量日期需確認
                </h3>
                <p className="text-xs text-slate-600">{pendingGrowthDateWarning}</p>
                <p className="text-xs text-slate-500">
                  若確認日期正確，仍可儲存；選擇返回會保留表單供你檢查。
                </p>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPendingGrowthDateWarning(null)}
                    className="flex-1 py-2 text-xs border rounded-xl text-slate-500 font-bold"
                  >
                    返回檢查
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingGrowthDateWarning(null);
                      processGrowthRecordSubmission(true);
                    }}
                    className="flex-1 py-2 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md"
                  >
                    仍要儲存
                  </button>
                </div>
              </div>
            </div>
          )}

          {pendingDuplicateGrowthRecord && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="duplicate-growth-record-title"
                className="w-full max-w-sm p-5 rounded-2xl border shadow-xl bg-white space-y-3 max-h-[90vh] overflow-y-auto"
              >
                <h3 id="duplicate-growth-record-title" className="font-bold text-sm text-amber-700">
                  該日期已有測量紀錄
                </h3>
                <p className="text-xs text-slate-600">
                  {pendingDuplicateGrowthRecord.record.date} 已有 {pendingDuplicateGrowthRecord.duplicates.length} 筆包含相同測量項目的紀錄。請確認是否仍要新增，系統不會覆蓋原紀錄。
                </p>
                <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1 text-xs">
                  {pendingDuplicateGrowthRecord.duplicates.map((record, index) => (
                    <div key={`${record.id || record.date}-${index}`} className="p-2 border rounded-xl bg-slate-50/70">
                      <div className="font-bold text-slate-800">
                        {record.date}{record.time ? ` ${record.time}` : ''}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 space-x-2">
                        {record.weight !== '' && record.weight !== null && typeof record.weight !== 'undefined' && (
                          <span>體重: <b className="text-slate-700">{normalizeMetricValue(record.weight, 'weight') ?? record.weight} kg</b></span>
                        )}
                        {record.height !== '' && record.height !== null && typeof record.height !== 'undefined' && (
                          <span>身長: <b className="text-slate-700">{record.height} cm</b></span>
                        )}
                        {record.head !== '' && record.head !== null && typeof record.head !== 'undefined' && (
                          <span>頭圍: <b className="text-slate-700">{record.head} cm</b></span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPendingDuplicateGrowthRecord(null)}
                    className="flex-1 py-2 text-xs border rounded-xl text-slate-500 font-bold"
                  >
                    返回檢查
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const pending = pendingDuplicateGrowthRecord;
                      setPendingDuplicateGrowthRecord(null);
                      if (pending) handleSaveNewGrowthRecord(pending.record);
                    }}
                    className="flex-1 py-2 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md"
                  >
                    仍新增
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    };

    function App() {
      const defaultNoteCategories = ['回診提問', '成長大事記', '其他備忘'];
      const defaultNoteCategory = defaultNoteCategories[0];
      const noteCategoryStorageKey = 'sun_baby_note_category_v1';
      const APP_LOCK_STORAGE_KEY = 'sun_baby_app_lock_v1';
      const APP_LOCK_PBKDF2_ITERATIONS = 600000;
      const readAppLockConfig = () => {
        try {
          const saved = localStorage.getItem(APP_LOCK_STORAGE_KEY);
          if (saved === null) return null;
          const config = JSON.parse(saved);
          if (config?.version === 1 && config.status === 'reenroll') return config;
          if (config?.version === 1
            && config.status === 'enabled'
            && config.passwordIterations === APP_LOCK_PBKDF2_ITERATIONS
            && /^[a-f0-9]{32}$/i.test(config.passwordSalt)
            && /^[a-f0-9]{64}$/i.test(config.passwordHash)
            && /^[a-f0-9]{32}$/i.test(config.recoverySalt)
            && /^[a-f0-9]{64}$/i.test(config.recoveryHash)) return config;
          console.error('Stored app lock configuration is invalid.');
          return { version: 1, status: 'error' };
        } catch (error) {
          console.error('Failed to read app lock configuration:', error);
          return { version: 1, status: 'error' };
        }
      };
      const getAppLockCrypto = () => {
        if (!window.isSecureContext
          || !window.crypto?.subtle
          || typeof window.crypto.getRandomValues !== 'function') {
          throw new Error('此瀏覽器或網址不支援安全的本機密碼功能，請使用 HTTPS 或本機安全網址。');
        }
        return window.crypto;
      };
      const bytesToHex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
      const hexToBytes = hex => Uint8Array.from(hex.match(/.{2}/g) || [], byte => parseInt(byte, 16));
      const createRandomHex = byteLength => {
        const bytes = new Uint8Array(byteLength);
        getAppLockCrypto().getRandomValues(bytes);
        return bytesToHex(bytes);
      };
      const deriveAppLockPasswordHash = async (password, salt) => {
        const cryptoApi = getAppLockCrypto();
        const key = await cryptoApi.subtle.importKey(
          'raw',
          new TextEncoder().encode(password),
          'PBKDF2',
          false,
          ['deriveBits']
        );
        const derivedBits = await cryptoApi.subtle.deriveBits({
          name: 'PBKDF2',
          salt: hexToBytes(salt),
          iterations: APP_LOCK_PBKDF2_ITERATIONS,
          hash: 'SHA-256'
        }, key, 256);
        return bytesToHex(new Uint8Array(derivedBits));
      };
      const deriveAppLockRecoveryHash = async (code, salt) => {
        const cryptoApi = getAppLockCrypto();
        const normalizedCode = code.replace(/[\s-]/g, '').toUpperCase();
        const digest = await cryptoApi.subtle.digest(
          'SHA-256',
          new TextEncoder().encode(`${salt}:${normalizedCode}`)
        );
        return bytesToHex(new Uint8Array(digest));
      };
      const constantTimeTextEquals = (left, right) => {
        if (typeof left !== 'string' || typeof right !== 'string' || left.length !== right.length) return false;
        let difference = 0;
        for (let index = 0; index < left.length; index += 1) {
          difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
        }
        return difference === 0;
      };
      const WELCOME_STATE_STORAGE_KEY = 'sun_baby_welcome_state_v1';
      const BLESSING_CARD_DRAFT_STORAGE_KEY = 'sun_baby_blessing_card_draft_v1';
      const DEFAULT_BLESSING_CARD_DRAFT = {
        theme: 'sunshine',
        babyName: '',
        message: '願你在自己的步調中安心長大，\n每一天都被愛與溫柔守護。'
      };
      const normalizeBlessingCardDraft = draft => ({
        theme: ['sunshine', 'blossom', 'sky'].includes(draft?.theme)
          ? draft.theme
          : DEFAULT_BLESSING_CARD_DRAFT.theme,
        babyName: typeof draft?.babyName === 'string'
          ? draft.babyName.slice(0, 20)
          : DEFAULT_BLESSING_CARD_DRAFT.babyName,
        message: typeof draft?.message === 'string'
          ? draft.message.slice(0, 120)
          : DEFAULT_BLESSING_CARD_DRAFT.message
      });
      const readBlessingCardDraft = () => {
        try {
          const savedDraft = localStorage.getItem(BLESSING_CARD_DRAFT_STORAGE_KEY);
          return savedDraft
            ? normalizeBlessingCardDraft(JSON.parse(savedDraft))
            : { ...DEFAULT_BLESSING_CARD_DRAFT };
        } catch (error) {
          console.error('Failed to read blessing card draft:', error);
          return { ...DEFAULT_BLESSING_CARD_DRAFT };
        }
      };
      const readInitialWelcomeVisibility = () => {
        try {
          const welcomeState = localStorage.getItem(WELCOME_STATE_STORAGE_KEY);
          if (welcomeState === 'pending') return true;
          if (welcomeState === 'completed') return false;
          for (let index = 0; index < localStorage.length; index += 1) {
            const key = localStorage.key(index);
            if (key && (key.startsWith('sun_baby_') || key === 'prematureBabyHelperCalculatorHistory')) {
              return false;
            }
          }
          return true;
        } catch (error) {
          console.error('Failed to read welcome window state:', error);
          return false;
        }
      };
      const AUTO_RESTORE_POINTS_STORAGE_KEY = 'sun_baby_auto_restore_points_v1';
      const AUTO_RESTORE_ON_STARTUP_STORAGE_KEY = 'sun_baby_auto_restore_on_startup_v1';
      const defaultDoctorNoteCategory = '門診提問';
      const doctorNoteCategoryStorageKey = 'sun_baby_doctor_note_category_v1';
      const normalizeDoctorNoteCategorySelection = category => (
        ['門診提問', '看診備忘'].includes(category)
          ? category
          : defaultDoctorNoteCategory
      );
      const normalizeNoteCategorySelection = (category, categories) => (
        category === '未分類'
        || defaultNoteCategories.includes(category)
        || categories.includes(category)
          ? category
          : defaultNoteCategory
      );
      const HEADER_CLOCK_SETTINGS_STORAGE_KEY = 'sun_baby_header_clock_settings_v1';
      const [themeMode, setThemeMode] = React.useState(() => {
        try {
          const savedThemeMode = localStorage.getItem('sun_baby_theme_mode_v1');
          if (['light', 'dark', 'system'].includes(savedThemeMode)) return savedThemeMode;
          return localStorage.getItem('sun_baby_night_mode_v1') === 'true' ? 'dark' : 'light';
        } catch (error) {
          console.error('Failed to read night mode preference:', error);
          return 'light';
        }
      });
      const [systemPrefersDark, setSystemPrefersDark] = React.useState(() => {
        try {
          return typeof window !== 'undefined'
            && typeof window.matchMedia === 'function'
            && window.matchMedia('(prefers-color-scheme: dark)').matches;
        } catch (error) {
          console.error('Failed to read system color preference:', error);
          return false;
        }
      });
      const isNightMode = themeMode === 'dark' || (themeMode === 'system' && systemPrefersDark);
      const [activeTab, setActiveTab] = React.useState('dashboard');
      const [careTabView, setCareTabView] = React.useState('journal');
      const [careCalendarDisplay, setCareCalendarDisplay] = React.useState('upcoming');
      const [selectedCalendarDate, setSelectedCalendarDate] = React.useState(() => {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      });
      const [calendarMonth, setCalendarMonth] = React.useState(() => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
      });
      const [showCalendarEventForm, setShowCalendarEventForm] = React.useState(false);
      const [editingCalendarEventId, setEditingCalendarEventId] = React.useState(null);
      const [calendarEventDraft, setCalendarEventDraft] = React.useState({
        title: '',
        date: '',
        time: '',
        category: 'appointment',
        notes: ''
      });
      const [hasUnsavedCalendarEventChanges, setHasUnsavedCalendarEventChanges] = React.useState(false);
      const [showWelcomeModal, setShowWelcomeModal] = React.useState(readInitialWelcomeVisibility);
      const [showHelpModal, setShowHelpModal] = React.useState(false);
      const [appLockState, setAppLockState] = React.useState(() => {
        const config = readAppLockConfig();
        return { config, isUnlocked: config === null };
      });
      const [showAppLockModal, setShowAppLockModal] = React.useState(false);
      const [appLockModalMode, setAppLockModalMode] = React.useState('setup');
      const [appLockPassword, setAppLockPassword] = React.useState('');
      const [appLockPasswordConfirm, setAppLockPasswordConfirm] = React.useState('');
      const [showAppLockPassword, setShowAppLockPassword] = React.useState(false);
      const [showAppLockPasswordConfirm, setShowAppLockPasswordConfirm] = React.useState(false);
      const [showAppLockCurrentPassword, setShowAppLockCurrentPassword] = React.useState(false);
      const [showAppLockUnlockPassword, setShowAppLockUnlockPassword] = React.useState(false);
      const [showAppLockRecoveryCode, setShowAppLockRecoveryCode] = React.useState(false);
      const [showPostUnlockLockChoice, setShowPostUnlockLockChoice] = React.useState(false);
      const [appLockRecoveryCode, setAppLockRecoveryCode] = React.useState('');
      const [appLockError, setAppLockError] = React.useState('');
      const [appLockBusy, setAppLockBusy] = React.useState(false);
      const [appLockAcknowledgedRecovery, setAppLockAcknowledgedRecovery] = React.useState(false);
      const [pendingAppLockEnrollment, setPendingAppLockEnrollment] = React.useState(null);
      const [showLockedAppClearConfirmation, setShowLockedAppClearConfirmation] = React.useState(false);
      const [lockedAppClearAcknowledged, setLockedAppClearAcknowledged] = React.useState(false);
      const [lockedAppClearBusy, setLockedAppClearBusy] = React.useState(false);
      const [lockedAppClearError, setLockedAppClearError] = React.useState('');
      const [showBlessingCardModal, setShowBlessingCardModal] = React.useState(false);
      const [savedBlessingCardDraft, setSavedBlessingCardDraft] = React.useState(readBlessingCardDraft);
      const [blessingCardTheme, setBlessingCardTheme] = React.useState(savedBlessingCardDraft.theme);
      const [blessingCardBabyName, setBlessingCardBabyName] = React.useState(savedBlessingCardDraft.babyName);
      const [blessingCardMessage, setBlessingCardMessage] = React.useState(savedBlessingCardDraft.message);
      const blessingCardCanvasRef = React.useRef(null);
      const [systemInfo, setSystemInfo] = React.useState({
        deviceModel: '讀取中…',
        operatingSystem: '讀取中…',
        browser: '讀取中…',
        browserName: '未知瀏覽器'
      });
      const [showBackupModal, setShowBackupModal] = React.useState(false);
      const [showDataMgmtModal, setShowDataMgmtModal] = React.useState(false);
      const [showStorageManagerModal, setShowStorageManagerModal] = React.useState(false);
      const [storageUsage, setStorageUsage] = React.useState({ bytes: 0, percent: 0, categories: [] });
      const storageUsagePercent = Math.min(100, Math.max(0, Number(storageUsage.percent)));
      const storageWarningLevelRef = React.useRef(0);
      const [showNotesModal, setShowNotesModal] = React.useState(false);
      const [showThemeMenu, setShowThemeMenu] = React.useState(false);
      const [themeMenuPosition, setThemeMenuPosition] = React.useState({ top: 8, right: 8 });
      const themeMenuTriggerRef = React.useRef(null);
      const themeMenuRef = React.useRef(null);
      const firstThemeMenuItemRef = React.useRef(null);
      const [showHeaderToolsMenu, setShowHeaderToolsMenu] = React.useState(false);
      const [headerToolsMenuPosition, setHeaderToolsMenuPosition] = React.useState({ top: 8, right: 8 });
      const headerToolsMenuTriggerRef = React.useRef(null);
      const headerToolsMenuRef = React.useRef(null);
      const [isMobileViewport, setIsMobileViewport] = React.useState(() => (
        typeof window !== 'undefined' ? window.innerWidth < 640 : false
      ));
      const [isExporting, setIsExporting] = React.useState(false);
      const [showPdfSettingsModal, setShowPdfSettingsModal] = React.useState(false);
      const [showPdfCareLogTypesModal, setShowPdfCareLogTypesModal] = React.useState(false);
      const [showPdfPasswordModal, setShowPdfPasswordModal] = React.useState(false);
      const [pendingUnsavedChange, setPendingUnsavedChange] = React.useState(null);
      const [pendingCareDeleteConfirmation, setPendingCareDeleteConfirmation] = React.useState(null);
      const [pdfPassword, setPdfPassword] = React.useState('');
      const [pdfPasswordConfirm, setPdfPasswordConfirm] = React.useState('');
      const [showPdfPassword, setShowPdfPassword] = React.useState(false);
      const [showPdfPasswordConfirm, setShowPdfPasswordConfirm] = React.useState(false);
      const [pdfPasswordError, setPdfPasswordError] = React.useState('');
      const DEFAULT_PDF_EXPORT_OPTIONS = {
        profile: true,
        growthRecords: true,
        growthChart: true,
        milestones: true,
        todayMilkProgress: true,
        careReminders: true,
        careCalendar: true,
        careLogs: true,
        careLogTypes: {
          feeding: true,
          diaper: true,
          bathing: true,
          solidFood: true,
          vaccination: true,
          temperature: true,
          medication: true,
          nutrition: true
        },
        doctor: true,
        notes: true,
        encryptPdf: false,
        showExportTime: true,
        showPageNumbers: false,
        showEstimatedPageCount: false,
        range: 'all',
        startDate: '',
        endDate: ''
      };
      const normalizePdfExportOptions = options => {
        const normalized = {
          ...DEFAULT_PDF_EXPORT_OPTIONS,
          ...Object.fromEntries(Object.entries(options)
            .filter(([key]) => Object.prototype.hasOwnProperty.call(DEFAULT_PDF_EXPORT_OPTIONS, key)))
        };
        const savedCareLogTypes = options.careLogTypes
          && typeof options.careLogTypes === 'object'
          && !Array.isArray(options.careLogTypes)
          ? options.careLogTypes
          : {};
        normalized.careLogTypes = {
          ...DEFAULT_PDF_EXPORT_OPTIONS.careLogTypes,
          ...Object.fromEntries(Object.entries(savedCareLogTypes)
            .filter(([key, value]) => (
              Object.prototype.hasOwnProperty.call(DEFAULT_PDF_EXPORT_OPTIONS.careLogTypes, key)
              && typeof value === 'boolean'
            )))
        };
        if (typeof options.growth === 'boolean') {
          if (!Object.prototype.hasOwnProperty.call(options, 'growthRecords')) normalized.growthRecords = options.growth;
          if (!Object.prototype.hasOwnProperty.call(options, 'growthChart')) normalized.growthChart = options.growth;
        }
        return normalized;
      };
      const [pdfExportOptions, setPdfExportOptions] = React.useState(() => {
        try {
          const saved = localStorage.getItem('sun_baby_pdf_export_options_v1');
          if (!saved) return DEFAULT_PDF_EXPORT_OPTIONS;
          const parsed = JSON.parse(saved);
          if (!parsed || typeof parsed !== 'object') return DEFAULT_PDF_EXPORT_OPTIONS;
          return normalizePdfExportOptions(parsed);
        } catch (error) {
          console.error('Failed to load PDF export settings:', error);
          return DEFAULT_PDF_EXPORT_OPTIONS;
        }
      });

      const [pdfExportDraft, setPdfExportDraft] = React.useState({ ...pdfExportOptions });

      const loadSavedPdfExportOptions = () => {
        try {
          const saved = localStorage.getItem('sun_baby_pdf_export_options_v1');
          if (!saved) return { ...DEFAULT_PDF_EXPORT_OPTIONS };
          const parsed = JSON.parse(saved);
          if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_PDF_EXPORT_OPTIONS };
          return normalizePdfExportOptions(parsed);
        } catch (error) {
          console.error('Failed to reload PDF export settings:', error);
          return { ...DEFAULT_PDF_EXPORT_OPTIONS };
        }
      };

      const openPdfSettingsModal = () => {
        const savedOptions = loadSavedPdfExportOptions();
        setPdfExportOptions(savedOptions);
        setPdfExportDraft({ ...savedOptions });
        setShowPdfSettingsModal(true);
      };

      const discardPdfSettingsChanges = () => {
        const savedOptions = loadSavedPdfExportOptions();
        setPdfExportOptions(savedOptions);
        setPdfExportDraft({ ...savedOptions });
        setShowPdfCareLogTypesModal(false);
        setShowPdfSettingsModal(false);
      };

      const closePdfSettingsModal = () => {
        if (JSON.stringify(pdfExportDraft) !== JSON.stringify(pdfExportOptions)) {
          requestUnsavedChangeConfirmation(
            discardPdfSettingsChanges,
            '放棄後會清除這次尚未儲存的 PDF 設定，已儲存的設定不受影響。要繼續編輯嗎？'
          );
          return;
        }
        discardPdfSettingsChanges();
      };

      const requestUnsavedChangeConfirmation = (onDiscard, message, options = {}) => {
        setPendingUnsavedChange({ onDiscard, message, ...options });
      };

      const handleConfirmDiscardUnsavedChange = () => {
        const onDiscard = pendingUnsavedChange?.onDiscard;
        setPendingUnsavedChange(null);
        if (onDiscard) onDiscard();
      };

      const handleCancelUnsavedChange = () => {
        const onCancel = pendingUnsavedChange?.onCancel;
        setPendingUnsavedChange(null);
        if (onCancel) onCancel();
      };

      const requestCareDeleteConfirmation = (title, message, onConfirm) => {
        setPendingCareDeleteConfirmation({ title, message, onConfirm });
      };

      const requestDataManagementConfirmation = (message, onConfirm) => {
        requestCareDeleteConfirmation('資料管理', message, onConfirm);
      };

      const handleConfirmCareDelete = () => {
        const onConfirm = pendingCareDeleteConfirmation?.onConfirm;
        setPendingCareDeleteConfirmation(null);
        if (onConfirm) onConfirm();
      };

      const [toastMsg, setToastMsg] = React.useState('');
      const [isInfoToast, setIsInfoToast] = React.useState(false);
      const toastTimeoutRef = React.useRef(null);

      const showToast = (msg, type = 'default') => {
              setIsInfoToast(type === 'info');
              setToastMsg(msg);
              if (toastTimeoutRef.current !== null) {
                clearTimeout(toastTimeoutRef.current);
              }
              toastTimeoutRef.current = setTimeout(() => {
                setToastMsg('');
                toastTimeoutRef.current = null;
              }, 3000);
            };

      const openAppLockSettings = () => {
        setAppLockModalMode(appLockState.config?.status === 'enabled' ? 'disable' : 'setup');
        setAppLockPassword('');
        setAppLockPasswordConfirm('');
        setShowAppLockPassword(false);
        setShowAppLockPasswordConfirm(false);
        setShowAppLockCurrentPassword(false);
        setShowPostUnlockLockChoice(false);
        setAppLockError('');
        setPendingAppLockEnrollment(null);
        setAppLockAcknowledgedRecovery(false);
        setShowAppLockModal(true);
      };

      const handlePrepareAppLockEnrollment = async event => {
        event.preventDefault();
        if (appLockBusy) return;
        if (!/^[\x21-\x7E]{4,8}$/.test(appLockPassword)) {
          setAppLockError('密碼需為 4 至 8 個英文字母、數字或半形符號，不可包含空格或中文。');
          return;
        }
        if (appLockPassword !== appLockPasswordConfirm) {
          setAppLockError('兩次輸入的密碼不一致，請重新確認。');
          return;
        }

        setAppLockBusy(true);
        try {
          const passwordSalt = createRandomHex(16);
          const passwordHash = await deriveAppLockPasswordHash(appLockPassword, passwordSalt);
          const recoveryCode = createRandomHex(24).match(/.{1,8}/g).join('-').toUpperCase();
          const recoverySalt = createRandomHex(16);
          const recoveryHash = await deriveAppLockRecoveryHash(recoveryCode, recoverySalt);
          setPendingAppLockEnrollment({
            version: 1,
            status: 'enabled',
            passwordIterations: APP_LOCK_PBKDF2_ITERATIONS,
            passwordSalt,
            passwordHash,
            recoverySalt,
            recoveryHash,
            recoveryCode
          });
          setAppLockPassword('');
          setAppLockPasswordConfirm('');
          setAppLockAcknowledgedRecovery(false);
          setAppLockError('');
        } catch (error) {
          console.error('Failed to prepare app lock enrollment:', error);
          setAppLockError(error.message || '無法安全設定門鎖，請稍後再試。');
        } finally {
          setAppLockBusy(false);
        }
      };

      const handleCopyAppLockRecoveryCode = async () => {
        const recoveryCode = pendingAppLockEnrollment?.recoveryCode;
        if (!recoveryCode) return;
        try {
          if (navigator.clipboard?.writeText) {
            try {
              await navigator.clipboard.writeText(recoveryCode);
              setAppLockError('');
              showToast('📋 復原碼已複製，請貼到安全的位置保存。');
              return;
            } catch (error) {
              console.warn('Clipboard API unavailable; trying the browser copy fallback.', error);
            }
          }
          const textarea = document.createElement('textarea');
          textarea.value = recoveryCode;
          textarea.setAttribute('readonly', '');
          textarea.style.position = 'fixed';
          textarea.style.left = '-9999px';
          document.body.appendChild(textarea);
          let copied = false;
          try {
            textarea.select();
            copied = document.execCommand('copy');
          } finally {
            document.body.removeChild(textarea);
          }
          if (!copied) throw new Error('Browser denied copying the recovery code.');
          setAppLockError('');
          showToast('📋 復原碼已複製，請貼到安全的位置保存。');
        } catch (error) {
          console.error('Failed to copy app lock recovery code:', error);
          setAppLockError('無法複製復原碼，請手動抄寫或下載保存。');
        }
      };

      const handleDownloadAppLockRecoveryCode = () => {
        const recoveryCode = pendingAppLockEnrollment?.recoveryCode;
        if (!recoveryCode) return;
        let objectUrl = null;
        const link = document.createElement('a');
        try {
          const fileContent = `巴掌小太陽本機門鎖復原碼\n\n復原碼：${recoveryCode}\n\n請妥善保存。取得此復原碼的人可以重設本機門鎖。`;
          const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
          objectUrl = URL.createObjectURL(blob);
          link.href = objectUrl;
          link.download = `巴掌小太陽_門鎖復原碼_${formatLocalDateTimeForFileName()}.txt`;
          document.body.appendChild(link);
          link.click();
          setAppLockError('');
          showToast('⬇️ 復原碼檔案已下載，請妥善保存。');
        } catch (error) {
          console.error('Failed to download app lock recovery code:', error);
          setAppLockError('無法下載復原碼，請手動抄寫或複製保存。');
        } finally {
          link.remove();
          if (objectUrl) URL.revokeObjectURL(objectUrl);
        }
      };

      const handleConfirmAppLockEnrollment = () => {
        if (!pendingAppLockEnrollment || !appLockAcknowledgedRecovery) return;
        const { recoveryCode, ...config } = pendingAppLockEnrollment;
        try {
          localStorage.setItem(APP_LOCK_STORAGE_KEY, JSON.stringify(config));
          setAppLockState({ config, isUnlocked: true });
          setPendingAppLockEnrollment(null);
          setShowAppLockModal(false);
          setAppLockPassword('');
          setAppLockPasswordConfirm('');
          setShowAppLockPassword(false);
          setShowAppLockPasswordConfirm(false);
          setAppLockError('');
          showToast('🔒 本機門鎖已啟用；每次重新開啟時都需要輸入密碼。');
        } catch (error) {
          console.error('Failed to save app lock configuration:', error);
          setAppLockError('無法儲存門鎖設定，請確認瀏覽器本機儲存空間可用後再試。');
        }
      };

      const handleUnlockApp = async event => {
        event.preventDefault();
        if (appLockBusy) return;
        const config = appLockState.config;
        if (!config || config.status !== 'enabled') return;
        setAppLockBusy(true);
        setAppLockError('');
        try {
          const passwordHash = await deriveAppLockPasswordHash(appLockPassword, config.passwordSalt);
          if (!constantTimeTextEquals(passwordHash, config.passwordHash)) {
            setAppLockError('密碼不正確，請再試一次，或使用復原碼重設門鎖。');
            return;
          }
          setAppLockState(current => ({ ...current, isUnlocked: true }));
          setAppLockPassword('');
          setShowAppLockUnlockPassword(false);
          setShowPostUnlockLockChoice(true);
        } catch (error) {
          console.error('Failed to verify app lock password:', error);
          setAppLockError(error.message || '無法驗證密碼，請稍後再試。');
        } finally {
          setAppLockBusy(false);
        }
      };

      const handleKeepAppLockEnabled = () => {
        setShowPostUnlockLockChoice(false);
        showToast('🔒 本機門鎖已維持開啟；重新開啟時仍需輸入密碼。');
      };

      const handleCloseAppLockAfterUnlock = () => {
        try {
          localStorage.removeItem(APP_LOCK_STORAGE_KEY);
          setAppLockState({ config: null, isUnlocked: true });
          setShowPostUnlockLockChoice(false);
          showToast('🔓 本機門鎖已關閉。');
        } catch (error) {
          console.error('Failed to close app lock after unlock:', error);
          setAppLockError('無法關閉門鎖，門鎖仍維持開啟。');
          setShowPostUnlockLockChoice(false);
        }
      };

      const handleRecoverAppLock = async event => {
        event.preventDefault();
        if (appLockBusy) return;
        const config = appLockState.config;
        const normalizedCode = appLockRecoveryCode.replace(/[\s-]/g, '').toUpperCase();
        if (!config || config.status !== 'enabled') return;
        if (!/^[A-F0-9]{48}$/.test(normalizedCode)) {
          setAppLockError('復原碼格式不正確，請確認已輸入完整復原碼。');
          return;
        }
        setAppLockBusy(true);
        setAppLockError('');
        try {
          const recoveryHash = await deriveAppLockRecoveryHash(normalizedCode, config.recoverySalt);
          if (!constantTimeTextEquals(recoveryHash, config.recoveryHash)) {
            setAppLockError('復原碼不正確，門鎖與照護資料均未變更。');
            return;
          }
          const reenrollMarker = { version: 1, status: 'reenroll' };
          localStorage.setItem(APP_LOCK_STORAGE_KEY, JSON.stringify(reenrollMarker));
          setAppLockState({ config: reenrollMarker, isUnlocked: false });
          setAppLockRecoveryCode('');
          setAppLockPassword('');
          setAppLockPasswordConfirm('');
          setShowAppLockRecoveryCode(false);
          setShowAppLockUnlockPassword(false);
          setPendingAppLockEnrollment(null);
          setAppLockAcknowledgedRecovery(false);
          setAppLockError('');
        } catch (error) {
          console.error('Failed to reset app lock with recovery code:', error);
          setAppLockError(error.message || '無法驗證復原碼或重設門鎖，照護資料未變更。');
        } finally {
          setAppLockBusy(false);
        }
      };

      const handleDisableAppLock = async event => {
        event.preventDefault();
        if (appLockBusy) return;
        const config = appLockState.config;
        if (!config || config.status !== 'enabled') return;
        setAppLockBusy(true);
        setAppLockError('');
        try {
          const passwordHash = await deriveAppLockPasswordHash(appLockPassword, config.passwordSalt);
          if (!constantTimeTextEquals(passwordHash, config.passwordHash)) {
            setAppLockError('密碼不正確，門鎖仍維持啟用。');
            return;
          }
          localStorage.removeItem(APP_LOCK_STORAGE_KEY);
          setAppLockState({ config: null, isUnlocked: true });
          setShowAppLockModal(false);
          setAppLockPassword('');
          setShowAppLockCurrentPassword(false);
          setAppLockError('');
          showToast('🔓 本機門鎖已關閉。');
        } catch (error) {
          console.error('Failed to disable app lock:', error);
          setAppLockError(error.message || '無法關閉門鎖，設定未變更。');
        } finally {
          setAppLockBusy(false);
        }
      };

      const handleClearLockedAppData = () => {
        if (lockedAppClearBusy) return;
        setLockedAppClearBusy(true);
        setLockedAppClearError('');
        try {
          const keysToClear = [...new Set([
            ...APP_STORAGE_KEYS,
            'prematureBabyHelperCalculatorHistory'
          ])];
          const failedKeys = [];
          keysToClear.forEach(key => {
            try {
              localStorage.removeItem(key);
              if (localStorage.getItem(key) !== null) failedKeys.push(key);
            } catch (error) {
              console.error('Failed to clear app storage from lock screen:', key, error);
              failedKeys.push(key);
            }
          });
          if (failedKeys.length > 0) {
            throw new Error(`Could not clear app storage keys: ${failedKeys.join(', ')}`);
          }
          localStorage.removeItem(APP_LOCK_STORAGE_KEY);
          if (localStorage.getItem(APP_LOCK_STORAGE_KEY) !== null) {
            throw new Error('Could not clear app lock configuration.');
          }
          window.location.reload();
        } catch (error) {
          console.error('Failed to clear app data from lock screen:', error);
          setLockedAppClearError('清除未能完成或無法確認，部分資料可能已受影響。若有已下載的備份，請使用備份還原；否則請勿再清除瀏覽器網站資料。');
        } finally {
          setLockedAppClearBusy(false);
        }
      };

      const getBasicSystemInfo = () => {
        const userAgent = navigator.userAgent || '';
        const platform = navigator.userAgentData?.platform || navigator.platform || '';
        const androidModel = userAgent.match(/Android\s[\d.]+;\s*([^;)]+?)\s+Build\/[^;)]+/i)?.[1]?.trim();
        const deviceModel = navigator.userAgentData?.model?.trim()
          || (androidModel && !/^(?:K|wv|arm|x86|mobile)$/i.test(androidModel) ? androidModel : '')
          || '無法取得（瀏覽器未提供）';
        let operatingSystem = '無法取得（瀏覽器未提供）';
        const androidVersion = userAgent.match(/Android\s([\d.]+)/i)?.[1];
        const iosVersion = userAgent.match(/CPU (?:iPhone )?OS\s([\d_]+)/i)?.[1]?.replace(/_/g, '.');
        const macVersion = userAgent.match(/Mac OS X\s([\d_.]+)/i)?.[1]?.replace(/_/g, '.');
        const windowsVersion = userAgent.match(/Windows NT\s([\d.]+)/i)?.[1];
        if (/android/i.test(platform) || androidVersion) {
          operatingSystem = androidVersion ? `Android ${androidVersion}` : 'Android（版本無法取得）';
        } else if (/ios|iphone|ipad/i.test(platform) || iosVersion) {
          operatingSystem = iosVersion ? `iOS ${iosVersion}` : 'iOS（版本無法取得）';
        } else if (/mac/i.test(platform) || macVersion) {
          operatingSystem = macVersion ? `macOS ${macVersion}` : 'macOS（版本無法取得）';
        } else if (/win/i.test(platform) || windowsVersion) {
          const windowsNames = {
            '10.0': 'Windows 10/11（瀏覽器未提供細分版本）',
            '6.3': 'Windows 8.1',
            '6.2': 'Windows 8',
            '6.1': 'Windows 7',
            '6.0': 'Windows Vista',
            '5.1': 'Windows XP'
          };
          operatingSystem = windowsNames[windowsVersion] || 'Windows（版本無法取得）';
        } else if (/cros/i.test(userAgent)) {
          operatingSystem = 'ChromeOS';
        } else if (/linux/i.test(platform) || /linux/i.test(userAgent)) {
          operatingSystem = 'Linux（版本無法取得）';
        }

        const browserPatterns = [
          { name: 'Samsung Internet', pattern: /SamsungBrowser\/([\d.]+)/i },
          { name: 'Microsoft Edge', pattern: /Edg(?:A|iOS)?\/([\d.]+)/i },
          { name: 'Opera', pattern: /OPR\/([\d.]+)/i },
          { name: 'Google Chrome', pattern: /CriOS\/([\d.]+)/i },
          { name: 'Google Chrome', pattern: /Chrome\/([\d.]+)/i },
          { name: 'Mozilla Firefox', pattern: /FxiOS\/([\d.]+)/i },
          { name: 'Mozilla Firefox', pattern: /Firefox\/([\d.]+)/i },
          { name: 'Safari', pattern: /Version\/([\d.]+)/i }
        ];
        const matchedBrowser = browserPatterns
          .map(browser => ({ ...browser, match: userAgent.match(browser.pattern) }))
          .find(browser => browser.match);

        return {
          deviceModel,
          operatingSystem,
          browserName: matchedBrowser?.name || '未知瀏覽器',
          browser: matchedBrowser
            ? `${matchedBrowser.name} ${matchedBrowser.match[1]}`
            : '未知瀏覽器'
        };
      };

      React.useEffect(() => {
        if (!showHelpModal) return undefined;
        let isActive = true;
        const userAgentData = navigator.userAgentData;
        setSystemInfo(getBasicSystemInfo());
        if (typeof userAgentData?.getHighEntropyValues !== 'function') {
          return () => { isActive = false; };
        }
        userAgentData.getHighEntropyValues(['model', 'platformVersion', 'fullVersionList'])
          .then(values => {
            if (!isActive) return;
            const platformName = String(userAgentData.platform || '').toLowerCase();
            const platformVersion = String(values.platformVersion || '').trim();
            const readablePlatformVersion = platformVersion.split('.').slice(0, 2).join('.').replace(/\.0$/, '');
            let operatingSystem = '';
            if (platformVersion && platformName.includes('windows')) {
              const majorVersion = Number(platformVersion.split('.')[0]);
              operatingSystem = majorVersion >= 13
                ? 'Windows 11'
                : majorVersion >= 10 ? 'Windows 10' : '';
            } else if (platformVersion && platformName.includes('android')) {
              operatingSystem = `Android ${readablePlatformVersion}`;
            } else if (platformVersion && platformName.includes('mac')) {
              operatingSystem = `macOS ${readablePlatformVersion}`;
            } else if (platformVersion && platformName.includes('ios')) {
              operatingSystem = `iOS ${readablePlatformVersion}`;
            }
            setSystemInfo(current => {
              const browserBrand = Array.isArray(values.fullVersionList)
                ? values.fullVersionList.find(item => (
                    item.brand === current.browserName
                    || (current.browserName === 'Mozilla Firefox' && item.brand === 'Firefox')
                  ))
                : null;
              return {
                ...current,
                deviceModel: values.model?.trim() || current.deviceModel,
                operatingSystem: operatingSystem || current.operatingSystem,
                browser: browserBrand?.version
                  ? `${current.browserName} ${browserBrand.version}`
                  : current.browser
              };
            });
          })
          .catch(error => {
            console.error('Failed to retrieve additional device information:', error);
          });
        return () => { isActive = false; };
      }, [showHelpModal]);

      const handleCopySystemInfo = async () => {
        const content = [
          '巴掌小太陽裝置資訊',
          `裝置型號：${systemInfo.deviceModel}`,
          `作業系統：${systemInfo.operatingSystem}`,
          `瀏覽器：${systemInfo.browser}`
        ].join('\n');
        try {
          if (navigator.clipboard?.writeText) {
            try {
              await navigator.clipboard.writeText(content);
              showToast('📋 裝置資訊已複製到剪貼簿！');
              return;
            } catch (error) {
              console.warn('Clipboard API unavailable; trying the browser copy fallback.', error);
            }
          }
          const textarea = document.createElement('textarea');
          textarea.value = content;
          textarea.setAttribute('readonly', '');
          textarea.style.position = 'fixed';
          textarea.style.left = '-9999px';
          document.body.appendChild(textarea);
          let copied = false;
          try {
            textarea.select();
            copied = document.execCommand('copy');
          } finally {
            document.body.removeChild(textarea);
          }
          if (!copied) throw new Error('Browser denied copying to clipboard.');
          showToast('📋 裝置資訊已複製到剪貼簿！');
        } catch (error) {
          console.error('Failed to copy device information:', error);
          showToast('⚠️ 無法複製裝置資訊，請檢查瀏覽器剪貼簿權限。');
        }
      };

      React.useEffect(() => () => {
        if (toastTimeoutRef.current !== null) {
          clearTimeout(toastTimeoutRef.current);
        }
      }, []);

      const [selectedMetric, setSelectedMetric] = React.useState('weight');
      const [selectedGender, setSelectedGender] = React.useState('boy');
      const DEFAULT_GROWTH_CHART_OPTIONS = {
        showPercentiles: true,
        showZeroBaseline: true,
        useChronoAxis: false
      };
      const [growthChartOptions, setGrowthChartOptions] = React.useState(() => {
        try {
          const saved = localStorage.getItem('sun_baby_growth_chart_options_v1');
          if (!saved) return DEFAULT_GROWTH_CHART_OPTIONS;
          const parsed = JSON.parse(saved);
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return DEFAULT_GROWTH_CHART_OPTIONS;
          return {
            showPercentiles: typeof parsed.showPercentiles === 'boolean' ? parsed.showPercentiles : true,
            showZeroBaseline: typeof parsed.showZeroBaseline === 'boolean' ? parsed.showZeroBaseline : true,
            useChronoAxis: typeof parsed.useChronoAxis === 'boolean' ? parsed.useChronoAxis : false
          };
        } catch (error) {
          console.error('Failed to load growth chart settings:', error);
          return DEFAULT_GROWTH_CHART_OPTIONS;
        }
      });
      const { showPercentiles, showZeroBaseline, useChronoAxis } = growthChartOptions;
      const saveGrowthChartOptions = options => {
        try {
          localStorage.setItem('sun_baby_growth_chart_options_v1', JSON.stringify(options));
          return true;
        } catch (error) {
          console.error('Failed to save growth chart settings:', error);
          return false;
        }
      };
      const setShowPercentiles = value => {
        const nextOptions = { ...growthChartOptions, showPercentiles: value };
        setGrowthChartOptions(nextOptions);
        return saveGrowthChartOptions(nextOptions);
      };
      const setShowZeroBaseline = value => {
        const nextOptions = { ...growthChartOptions, showZeroBaseline: value };
        setGrowthChartOptions(nextOptions);
        return saveGrowthChartOptions(nextOptions);
      };
      const setUseChronoAxis = value => {
        const nextOptions = { ...growthChartOptions, useChronoAxis: value };
        setGrowthChartOptions(nextOptions);
        return saveGrowthChartOptions(nextOptions);
      };

      const normalizeBirthWeightToGrams = value => {
        if (value === '' || value === null || typeof value === 'undefined') return '';
        const weight = Number(value);
        if (!Number.isFinite(weight)) return value;
        return String(weight > 0 && weight < 30 ? weight * 1000 : weight);
      };

      const [babyInfo, setBabyInfo] = React.useState(() => {
        const saved = localStorage.getItem('sun_baby_profile_v5');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            parsed.birthWeight = normalizeBirthWeightToGrams(parsed.birthWeight);
            if (parsed.birthDate) parsed.birthDate = sanitizeDateStr(parsed.birthDate);
            if (parsed.dueDate) parsed.dueDate = sanitizeDateStr(parsed.dueDate);

            // Validate birthDate <= dueDate. If reversed, attempt to fix by swapping and persist the correction.
            try {
              const pb = parsed.birthDate ? parseDateOnly(parsed.birthDate) : null;
              const pd = parsed.dueDate ? parseDateOnly(parsed.dueDate) : null;
              if (pb && pd && pb.getTime() > pd.getTime() && parsed.birthDueDateOrderConfirmed !== true) {
                // Detected inconsistent stored profile where birthDate is later than dueDate.
                // Swap to correct order assuming values were entered reversed.
                const corrected = { ...parsed, birthDate: parsed.dueDate, dueDate: parsed.birthDate };
                try {
                  localStorage.setItem('sun_baby_profile_v5', JSON.stringify(corrected));
                  // set a transient flag so we can notify user after mount
                  if (typeof window !== 'undefined') window.__sun_profile_fix_notice = '🔧 已自動修正寶寶出生日期與預產期的順序（偵測到顛倒）';
                } catch (e) {}
                return corrected;
              }
            } catch (e) {
              // ignore parse errors and fall back to parsed
            }

            return parsed;
          } catch (e) {}
        }
        return {
          name: '',
          gender: 'boy',
          gestationalWeeks: '',
          birthWeight: '',
          birthDate: '',
          dueDate: '',
          currentWeight: '',
          currentHeight: '',
          currentHead: '',
          targetDailyMilk: '',
        };
      });

      const [growthHistory, setGrowthHistory] = React.useState(() => {
        const saved = localStorage.getItem('sun_baby_growth_history_v1');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) {
              return parsed.map(item => ({
                ...item,
                date: sanitizeDateStr(item.date)
              }));
            }
          } catch (e) {}
        }
        return [];
      });

      const [logs, setLogs] = React.useState(() => {
        const saved = localStorage.getItem('sun_baby_logs_v1');
        if (saved) {
          try { return JSON.parse(saved); } catch (e) {}
        }
        return [];
      });
      const [careLogStartDate, setCareLogStartDate] = React.useState('');
      const [careLogEndDate, setCareLogEndDate] = React.useState('');
      const [careLogCategory, setCareLogCategory] = React.useState('all');
      const careLogTypeLabels = { feeding: '餵奶', diaper: '尿布', bathing: '洗澡', solidFood: '副食品', vaccination: '疫苗', temperature: '體溫', medication: '用藥', nutrition: '營養品' };
      const careLogTemperatureMethodLabels = { axillary: '腋溫', ear: '耳溫', forehead: '額溫' };
      const pdfCareLogTypeOptions = [
        { key: 'feeding', label: '餵奶' },
        { key: 'diaper', label: '尿布' },
        { key: 'bathing', label: '洗澡' },
        { key: 'solidFood', label: '副食品' },
        { key: 'vaccination', label: '疫苗' },
        { key: 'temperature', label: '體溫' },
        { key: 'medication', label: '用藥' },
        { key: 'nutrition', label: '營養品' }
      ];
      const getPdfCareLogType = log => (
        Object.prototype.hasOwnProperty.call(DEFAULT_PDF_EXPORT_OPTIONS.careLogTypes, log.type)
          ? log.type
          : null
      );
      const filterPdfCareLogs = (records, options) => records.filter(log => (
        options.careLogTypes[getPdfCareLogType(log)]
      ));
      const careLogTypeIcons = { feeding: '🍼', diaper: '👶', bathing: '🛁', solidFood: '🥣', vaccination: '💉', temperature: '🌡️', medication: '💊', nutrition: '🧴' };
      const VACCINE_NAME_SUGGESTIONS_STORAGE_KEY = 'sun_baby_vaccine_name_suggestions_v1';
      const FOOD_NAME_SUGGESTIONS_STORAGE_KEY = 'sun_baby_food_name_suggestions_v1';
      const CARE_CALENDAR_NAME_SUGGESTIONS_STORAGE_KEY = 'sun_baby_care_calendar_name_suggestions_v1';
      const CARE_REMINDER_TITLE_SUGGESTIONS_STORAGE_KEY = 'sun_baby_care_reminder_title_suggestions_v1';
      const CUSTOM_MILK_TYPE_SUGGESTIONS_STORAGE_KEY = 'sun_baby_custom_milk_type_suggestions_v1';
      const CUSTOM_FEEDING_METHOD_SUGGESTIONS_STORAGE_KEY = 'sun_baby_custom_feeding_method_suggestions_v1';
      const CUSTOM_TEMPERATURE_METHOD_SUGGESTIONS_STORAGE_KEY = 'sun_baby_custom_temperature_method_suggestions_v1';
      const VACCINATION_LOCATION_SUGGESTIONS_STORAGE_KEY = 'sun_baby_vaccination_location_suggestions_v1';
      const CUSTOM_DOSE_UNIT_SUGGESTIONS_STORAGE_KEY = 'sun_baby_custom_dose_unit_suggestions_v1';
      const NOTE_TITLE_SUGGESTIONS_STORAGE_KEY = 'sun_baby_note_title_suggestions_v1';
      const NOTE_CATEGORY_SUGGESTIONS_STORAGE_KEY = 'sun_baby_note_category_suggestions_v1';
      const INPUT_SUGGESTION_BACKUP_FIELDS = [
        'vaccineNameSuggestions',
        'foodNameSuggestions',
        'careCalendarNameSuggestions',
        'careReminderTitleSuggestions',
        'customMilkTypeSuggestions',
        'customFeedingMethodSuggestions',
        'customTemperatureMethodSuggestions',
        'vaccinationLocationSuggestions',
        'customDoseUnitSuggestions',
        'notebookTitleSuggestions',
        'noteCategorySuggestions'
      ];
      const normalizeInputSuggestions = suggestions => {
        const seen = new Set();
        return suggestions
          .filter(value => typeof value === 'string')
          .map(value => value.trim())
          .filter(value => {
            const normalized = value.toLocaleLowerCase();
            if (!normalized || seen.has(normalized)) return false;
            seen.add(normalized);
            return true;
          });
      };
      const loadInputSuggestions = (storageKey, records, field) => {
        const saved = localStorage.getItem(storageKey);
        if (saved !== null) {
          try {
            const parsed = JSON.parse(saved);
            return normalizeInputSuggestions(Array.isArray(parsed) ? parsed : []);
          } catch (error) {
            console.error('Failed to load input suggestions:', storageKey, error);
            return [];
          }
        }
        return normalizeInputSuggestions(records.map(record => record[field]));
      };
      const getBackupInputSuggestions = (backupData, field, fallbackValues) => (
        normalizeInputSuggestions(Array.isArray(backupData[field]) ? backupData[field] : fallbackValues)
      );
      const formatCareLogTemperatureMethod = log => {
        if (log.temperatureMethod === 'custom') return String(log.temperatureMethodCustom || '').trim() || '其他';
        return careLogTemperatureMethodLabels[log.temperatureMethod] || '';
      };
      const formatCareLogDetail = log => {
        const detail = log.detail || '';
        if (log.type === 'temperature') return '';
        if (log.type === 'solidFood' || log.type === 'vaccination') {
          return detail.replace(/^(?:🥣|💉)\s*/, '') || '—';
        }
        if (log.type === 'medication') return String(log.medicineName || detail || '—');
        if (log.type === 'nutrition') return String(log.nutritionName || detail || '—');
        if (log.type === 'feeding' || log.type === 'diaper' || log.type === 'bathing') return detail;
        return detail || '—';
      };

      const isValidCareReminder = reminder => (
        reminder
        && typeof reminder.id === 'string'
        && typeof reminder.title === 'string'
        && typeof reminder.dueAt === 'string'
        && Number.isFinite(new Date(reminder.dueAt).getTime())
        && (typeof reminder.showRemainingTime === 'undefined' || typeof reminder.showRemainingTime === 'boolean')
      );
      const CARE_CALENDAR_EVENTS_STORAGE_KEY = 'sun_baby_care_calendar_events_v1';
      const CARE_CALENDAR_EVENT_TYPES = {
        appointment: '回診',
        vaccination: '疫苗',
        therapy: '療育',
        other: '其他'
      };
      const isValidCareCalendarEvent = event => {
        if (!event
          || typeof event.id !== 'string'
          || typeof event.title !== 'string'
          || !event.title.trim()
          || event.title.length > 80
          || typeof event.date !== 'string'
          || !/^\d{4}-\d{2}-\d{2}$/.test(event.date)
          || !(event.time === '' || (typeof event.time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(event.time)))
          || !Object.prototype.hasOwnProperty.call(CARE_CALENDAR_EVENT_TYPES, event.category)
          || typeof event.notes !== 'string'
          || event.notes.length > 500) return false;
        const [year, month, day] = event.date.split('-').map(Number);
        const parsedDate = new Date(year, month - 1, day);
        return parsedDate.getFullYear() === year
          && parsedDate.getMonth() === month - 1
          && parsedDate.getDate() === day;
      };
      const getCareReminderRepeatInterval = reminder => (
        Number.isInteger(reminder.repeatIntervalMinutes)
        && reminder.repeatIntervalMinutes >= 1
        && reminder.repeatIntervalMinutes <= 1440
          ? reminder.repeatIntervalMinutes
          : null
      );
      const getCareReminderNotificationTime = reminder => {
        const nextRepeatAt = new Date(reminder.nextRepeatToastAt || '').getTime();
        return getCareReminderRepeatInterval(reminder) !== null && Number.isFinite(nextRepeatAt)
          ? nextRepeatAt
          : new Date(reminder.dueAt).getTime();
      };
      const CARE_REMINDER_FORM_DRAFT_STORAGE_KEY = 'sun_baby_care_reminder_form_draft_v1';
      const CARE_REMINDERS_ENABLED_STORAGE_KEY = 'sun_baby_care_reminders_enabled_v1';
      const isValidCareReminderFormDraft = draft => (
        draft !== null
        && typeof draft === 'object'
        && !Array.isArray(draft)
        && typeof draft.title === 'string'
        && draft.title.length <= 80
        && typeof draft.dateTime === 'string'
        && draft.dateTime.length <= 16
        && (draft.editingReminderId === null
          || typeof draft.editingReminderId === 'string'
          || (typeof draft.editingReminderId === 'number' && Number.isFinite(draft.editingReminderId)))
        && typeof draft.repeatReminder === 'boolean'
        && (typeof draft.showRemainingTime === 'undefined' || typeof draft.showRemainingTime === 'boolean')
        && typeof draft.repeatIntervalValue === 'string'
        && draft.repeatIntervalValue.length <= 20
        && ['minutes', 'hours'].includes(draft.repeatIntervalUnit)
        && typeof draft.showReminderForm === 'boolean'
      );
      const readCareReminderFormDraft = () => {
        try {
          const savedDraft = localStorage.getItem(CARE_REMINDER_FORM_DRAFT_STORAGE_KEY);
          if (!savedDraft) return null;
          const parsedDraft = JSON.parse(savedDraft);
          if (parsedDraft === null) return null;
          if (!isValidCareReminderFormDraft(parsedDraft)) {
            console.error('Invalid saved care reminder form draft; using default values.');
            return null;
          }
          return parsedDraft;
        } catch (error) {
          console.error('Failed to read saved care reminder form draft:', error);
          return null;
        }
      };
      const [initialCareReminderFormDraft] = React.useState(readCareReminderFormDraft);
      const [careReminders, setCareReminders] = React.useState(() => {
        const saved = localStorage.getItem('sun_baby_care_reminders_v1');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) return parsed.filter(isValidCareReminder);
          } catch (e) {}
        }
        return [];
      });
      const [careCalendarEvents, setCareCalendarEvents] = React.useState(() => {
        const saved = localStorage.getItem(CARE_CALENDAR_EVENTS_STORAGE_KEY);
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) return parsed.filter(isValidCareCalendarEvent);
          } catch (error) {
            console.error('Failed to load care calendar events:', error);
          }
        }
        return [];
      });
      const [areCareRemindersEnabled, setAreCareRemindersEnabled] = React.useState(() => (
        localStorage.getItem(CARE_REMINDERS_ENABLED_STORAGE_KEY) !== 'false'
      ));
      const [showReminderForm, setShowReminderForm] = React.useState(() => initialCareReminderFormDraft?.showReminderForm || false);
      const [reminderTitle, setReminderTitle] = React.useState(() => initialCareReminderFormDraft?.title || '');
      const [editingReminderId, setEditingReminderId] = React.useState(() => (
        initialCareReminderFormDraft
        && careReminders.some(reminder => reminder.id === initialCareReminderFormDraft.editingReminderId)
          ? initialCareReminderFormDraft.editingReminderId
          : null
      ));
      const [repeatReminder, setRepeatReminder] = React.useState(() => initialCareReminderFormDraft?.repeatReminder || false);
      const [repeatIntervalValue, setRepeatIntervalValue] = React.useState(() => (
        initialCareReminderFormDraft ? initialCareReminderFormDraft.repeatIntervalValue : '1'
      ));
      const [repeatIntervalUnit, setRepeatIntervalUnit] = React.useState(() => initialCareReminderFormDraft?.repeatIntervalUnit || 'hours');
      const [isReminderFormDraftDirty, setIsReminderFormDraftDirty] = React.useState(() => initialCareReminderFormDraft !== null);
      const [hasUnsavedReminderFormChanges, setHasUnsavedReminderFormChanges] = React.useState(() => initialCareReminderFormDraft !== null);
      const resetReminderRepeatSettings = () => {
        setRepeatReminder(false);
        setRepeatIntervalValue('1');
        setRepeatIntervalUnit('hours');
      };
      const formatReminderDateTimeInput = date => {
        const pad = value => String(value).padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
      };
      const getReminderDefaultDateTime = () => {
        const date = new Date(Date.now() + 60 * 60 * 1000);
        return formatReminderDateTimeInput(date);
      };
      const [reminderDateTime, setReminderDateTime] = React.useState(() => (
        initialCareReminderFormDraft ? initialCareReminderFormDraft.dateTime : getReminderDefaultDateTime()
      ));
      const resetCareReminderFormDraft = () => {
        setShowReminderForm(false);
        setReminderTitle('');
        setEditingReminderId(null);
        resetReminderRepeatSettings();
        setReminderDateTime(getReminderDefaultDateTime());
        setIsReminderFormDraftDirty(false);
        setHasUnsavedReminderFormChanges(false);
        try {
          localStorage.removeItem(CARE_REMINDER_FORM_DRAFT_STORAGE_KEY);
        } catch (error) {
          console.error('Failed to clear care reminder form draft:', error);
          showToast('⚠️ 無法清除照護提醒表單草稿，請稍後再試。');
        }
      };
      const handleRequestCloseCareReminderForm = () => {
        if (hasUnsavedReminderFormChanges) {
          requestUnsavedChangeConfirmation(
            resetCareReminderFormDraft,
            '放棄後會清除這次尚未儲存的照護提醒，已儲存的提醒不受影響。要繼續編輯嗎？'
          );
          return;
        }
        resetCareReminderFormDraft();
      };
      const [reminderNow, setReminderNow] = React.useState(Date.now());
      const notifiedReminderIdsRef = React.useRef(new Set());
      const repeatedReminderToastTimesRef = React.useRef(new Map());

      const [vaccinationLogs, setVaccinationLogs] = React.useState(() => {
        const saved = localStorage.getItem('sun_baby_vaccination_logs_v1');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) return parsed;
          } catch (e) {}
        }
        return [];
      });
      const [solidFoodLogs, setSolidFoodLogs] = React.useState(() => {
        const saved = localStorage.getItem('sun_baby_solid_food_logs_v1');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) return parsed;
          } catch (e) {}
        }
        return [];
      });
      const [vaccineNameSuggestions, setVaccineNameSuggestions] = React.useState(() => (
        loadInputSuggestions(VACCINE_NAME_SUGGESTIONS_STORAGE_KEY, vaccinationLogs, 'vaccineName')
      ));
      const [foodNameSuggestions, setFoodNameSuggestions] = React.useState(() => (
        loadInputSuggestions(FOOD_NAME_SUGGESTIONS_STORAGE_KEY, solidFoodLogs, 'foodName')
      ));
      const [careCalendarNameSuggestions, setCareCalendarNameSuggestions] = React.useState(() => (
        loadInputSuggestions(CARE_CALENDAR_NAME_SUGGESTIONS_STORAGE_KEY, careCalendarEvents, 'title')
      ));
      const [careReminderTitleSuggestions, setCareReminderTitleSuggestions] = React.useState(() => (
        loadInputSuggestions(
          CARE_REMINDER_TITLE_SUGGESTIONS_STORAGE_KEY,
          careReminders.filter(reminder => reminder.title && reminder.title !== '照護提醒'),
          'title'
        )
      ));
      const [customMilkTypeSuggestions, setCustomMilkTypeSuggestions] = React.useState(() => (
        loadInputSuggestions(
          CUSTOM_MILK_TYPE_SUGGESTIONS_STORAGE_KEY,
          logs.filter(log => log.type === 'feeding' && log.milkType && !['母乳', '配方奶', '混合'].includes(log.milkType)),
          'milkType'
        )
      ));
      const [customFeedingMethodSuggestions, setCustomFeedingMethodSuggestions] = React.useState(() => (
        loadInputSuggestions(
          CUSTOM_FEEDING_METHOD_SUGGESTIONS_STORAGE_KEY,
          logs.filter(log => log.type === 'feeding' && log.feedingMethod && !['瓶餵', '親餵'].includes(log.feedingMethod)),
          'feedingMethod'
        )
      ));
      const [customTemperatureMethodSuggestions, setCustomTemperatureMethodSuggestions] = React.useState(() => (
        loadInputSuggestions(
          CUSTOM_TEMPERATURE_METHOD_SUGGESTIONS_STORAGE_KEY,
          logs.filter(log => log.type === 'temperature' && log.temperatureMethod === 'custom'),
          'temperatureMethodCustom'
        )
      ));
      const [vaccinationLocationSuggestions, setVaccinationLocationSuggestions] = React.useState(() => (
        loadInputSuggestions(VACCINATION_LOCATION_SUGGESTIONS_STORAGE_KEY, vaccinationLogs, 'location')
      ));
      const getSolidFoodRecordForLog = log => log.type === 'solidFood' ? solidFoodLogs.find(record => (
        record.id === log.sourceId
        || (record.date === log.date && log.detail?.includes(record.foodName))
      )) : null;
      const getVaccinationRecordForLog = log => log.type === 'vaccination' ? vaccinationLogs.find(record => (
        record.id === log.sourceId
        || (record.date === log.date && log.detail?.includes(record.vaccineName))
      )) : null;
      const formatCareLogSupplement = log => {
        const solidFoodRecord = getSolidFoodRecordForLog(log);
        const vaccinationRecord = getVaccinationRecordForLog(log);
        const details = [];
        const temperatureMethod = log.type === 'temperature' ? formatCareLogTemperatureMethod(log) : '';
        if (temperatureMethod) details.push(`測量方式：${temperatureMethod}`);
        if (solidFoodRecord) {
          const allergySeverity = solidFoodRecord.allergySeverity === 'mild'
            ? '輕微'
            : solidFoodRecord.allergySeverity === 'severe' ? '嚴重' : '';
          const reactions = Array.isArray(solidFoodRecord.reactions)
            ? solidFoodRecord.reactions.join('、')
            : solidFoodRecord.reactions || '';
          if (allergySeverity) details.push(`過敏等級：${allergySeverity}`);
          if (reactions) details.push(`反應：${reactions}`);
        }
        if (vaccinationRecord) {
          if (vaccinationRecord.location) details.push(`接種地點：${vaccinationRecord.location}`);
          const sideEffects = Array.isArray(vaccinationRecord.sideEffects)
            ? vaccinationRecord.sideEffects.join('、')
            : vaccinationRecord.sideEffects || '';
          if (sideEffects) details.push(`副作用：${sideEffects}`);
        }
        if (log.type === 'medication' && log.medicationRoute) {
          details.push(`用藥方式：${log.medicationRoute}`);
        }
        if (log.type === 'nutrition' && log.nutritionRoute) {
          details.push(`使用方式：${log.nutritionRoute}`);
        }
        const notes = log.notes || solidFoodRecord?.notes || vaccinationRecord?.notes;
        if (notes) details.push(`備註：${notes}`);
        return details.join('\n');
      };
      const parseVaccinationDose = dose => {
        const value = String(dose || '').trim();
        const match = value.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
        if (!match) return { dose: value, doseUnit: 'custom', customDoseUnit: '' };
        const doseUnit = match[2].trim();
        const normalizedDoseUnit = doseUnit.toLowerCase();
        const knownDoseUnits = {
          ml: 'ml',
          mg: 'mg',
          'μg': 'mcg',
          'µg': 'mcg',
          mcg: 'mcg',
          iu: 'IU',
          '滴': '滴'
        };
        const matchedDoseUnit = knownDoseUnits[normalizedDoseUnit];
        return {
          dose: match[1],
          doseUnit: matchedDoseUnit || 'custom',
          customDoseUnit: matchedDoseUnit ? '' : doseUnit
        };
      };
      const [customDoseUnitSuggestions, setCustomDoseUnitSuggestions] = React.useState(() => (
        loadInputSuggestions(
          CUSTOM_DOSE_UNIT_SUGGESTIONS_STORAGE_KEY,
          vaccinationLogs.map(record => parseVaccinationDose(record.dose)).filter(record => record.doseUnit === 'custom'),
          'customDoseUnit'
        )
      ));
      const vaccinationDoseUnitOptions = [
        { value: 'ml', label: 'ml（毫升）' },
        { value: 'mg', label: 'mg（毫克）' },
        { value: 'mcg', label: 'mcg（微克）' },
        { value: 'IU', label: 'IU（國際單位）' },
        { value: '滴', label: '滴' },
        { value: 'custom', label: '自訂' }
      ];
      const formatVaccinationDose = form => {
        const dose = String(form.dose || '').trim();
        if (!dose) return '';
        const doseUnit = form.doseUnit === 'custom' ? String(form.customDoseUnit || '').trim() : form.doseUnit;
        return doseUnit ? `${dose} ${doseUnit}` : dose;
      };
      const formatCareLogAmount = log => {
        if (log.type === 'temperature' && log.temperatureC !== undefined && log.temperatureC !== null && log.temperatureC !== '') {
          return `${log.temperatureC}°C`;
        }
        const solidFoodRecord = getSolidFoodRecordForLog(log);
        const vaccinationRecord = getVaccinationRecordForLog(log);
        if (vaccinationRecord && Object.prototype.hasOwnProperty.call(vaccinationRecord, 'dose')) {
          return String(vaccinationRecord.dose || '').replace(/[μµ]g/gi, 'mcg');
        }
        if (log.amount) return String(log.amount);
        if (solidFoodRecord?.amount) return `${solidFoodRecord.amount}ml/湯匙`;
        if (vaccinationRecord?.doseNumber) return `${vaccinationRecord.doseNumber} 劑`;
        const legacyDose = String(log.detail || '').match(/第\s*(\d+)\s*劑/);
        return legacyDose ? `${legacyDose[1]} 劑` : '';
      };

      const [doctorNotes, setDoctorNotes] = React.useState(() => {
        const saved = localStorage.getItem('sun_baby_doctor_notes_v1');
        if (saved) {
          try { return JSON.parse(saved); } catch (e) {}
        }
        return [];
      });
      const [doctorNoteFilterStartDate, setDoctorNoteFilterStartDate] = React.useState('');
      const [doctorNoteFilterEndDate, setDoctorNoteFilterEndDate] = React.useState('');
      const [doctorNoteFilterCategory, setDoctorNoteFilterCategory] = React.useState('all');
      const [doctorNoteSearchQuery, setDoctorNoteSearchQuery] = React.useState('');
      const [doctorVisitSummary, setDoctorVisitSummary] = React.useState(() => {
        const saved = localStorage.getItem('sun_baby_doctor_visit_summary_v1');
        return typeof saved === 'string' ? saved : '';
      });
      const [doctorVisitSummaryDraft, setDoctorVisitSummaryDraft] = React.useState(doctorVisitSummary);
      const [isEditingDoctorVisitSummary, setIsEditingDoctorVisitSummary] = React.useState(false);

      const [notes, setNotes] = React.useState(() => {
        const saved = localStorage.getItem('sun_baby_notes_v1');
        if (saved) {
          try { return JSON.parse(saved); } catch (e) {}
        }
        return [];
      });
      const [noteTitleSuggestions, setNoteTitleSuggestions] = React.useState(() => (
        loadInputSuggestions(
          NOTE_TITLE_SUGGESTIONS_STORAGE_KEY,
          notes.filter(note => typeof note?.title === 'string'),
          'title'
        )
      ));
      const NOTE_CATEGORY_MAX_LENGTH = 20;
      const NOTE_CONTENT_MAX_LENGTH = 2000;
      const NOTE_MAX_COUNT = 2000;
      const NOTEBOOK_FORM_DRAFT_STORAGE_KEY = 'sun_baby_notebook_form_draft_v1';
      const isValidNotebookFormDraft = draft => (
        draft !== null
        && typeof draft === 'object'
        && !Array.isArray(draft)
        && typeof draft.category === 'string'
        && draft.category.length <= NOTE_CATEGORY_MAX_LENGTH
        && typeof draft.isCustomNoteCategory === 'boolean'
        && typeof draft.title === 'string'
        && draft.title.length <= 30
        && typeof draft.content === 'string'
        && draft.content.length <= NOTE_CONTENT_MAX_LENGTH
      );
      const readNotebookFormDraft = () => {
        try {
          const savedDraft = localStorage.getItem(NOTEBOOK_FORM_DRAFT_STORAGE_KEY);
          if (!savedDraft) return null;
          const parsedDraft = JSON.parse(savedDraft);
          if (parsedDraft === null) return null;
          if (!isValidNotebookFormDraft(parsedDraft)) {
            console.error('Invalid saved notebook form draft; using default values.');
            return null;
          }
          return parsedDraft;
        } catch (error) {
          console.error('Failed to read saved notebook form draft:', error);
          return null;
        }
      };
      const [initialNotebookFormDraft] = React.useState(readNotebookFormDraft);
      const [noteCategories, setNoteCategories] = React.useState(() => {
        const saved = localStorage.getItem('sun_baby_note_categories_v1');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) {
              return [...new Set([
                ...parsed,
                ...notes.map(note => note.category || note.tag)
              ].filter(category => typeof category === 'string' && category.trim() && category !== '全部' && category !== '未分類'))];
            }
          } catch (e) {}
        }
        return [...new Set([
          ...defaultNoteCategories,
          ...notes.map(note => note.category || note.tag)
        ].filter(category => typeof category === 'string' && category.trim() && category !== '全部' && category !== '未分類'))];
      });
      const [noteCategorySuggestions, setNoteCategorySuggestions] = React.useState(() => (
        loadInputSuggestions(
          NOTE_CATEGORY_SUGGESTIONS_STORAGE_KEY,
          noteCategories
            .filter(category => !defaultNoteCategories.includes(category))
            .map(title => ({ title })),
          'title'
        )
      ));

      // Notebook Form & Editing States
      const [noteCategory, setNoteCategory] = React.useState(() => {
        const saved = localStorage.getItem(noteCategoryStorageKey);
        if (initialNotebookFormDraft?.isCustomNoteCategory) return initialNotebookFormDraft.category;
        if (initialNotebookFormDraft) {
          return normalizeNoteCategorySelection(initialNotebookFormDraft.category, noteCategories);
        }
        return normalizeNoteCategorySelection(saved, noteCategories);
      });
      const [isCustomNoteCategory, setIsCustomNoteCategory] = React.useState(() => (
        initialNotebookFormDraft?.isCustomNoteCategory || false
      ));
      const [showNotebookTemplates, setShowNotebookTemplates] = React.useState(false);
      const [selectedNotebookTemplateTitle, setSelectedNotebookTemplateTitle] = React.useState(null);
      const [showNoteCategoryManager, setShowNoteCategoryManager] = React.useState(false);
      const [newNoteCategory, setNewNoteCategory] = React.useState('');
      const [editingNoteCategory, setEditingNoteCategory] = React.useState(null);
      const [editedNoteCategory, setEditedNoteCategory] = React.useState('');
      const [noteTitle, setNoteTitle] = React.useState(() => initialNotebookFormDraft?.title || '');
      const [noteContent, setNoteContent] = React.useState(() => initialNotebookFormDraft?.content || '');
      const [isNotebookFormDraftDirty, setIsNotebookFormDraftDirty] = React.useState(() => initialNotebookFormDraft !== null);
      const [noteVoiceField, setNoteVoiceField] = React.useState(null);
      const [noteVoiceTargetField, setNoteVoiceTargetField] = React.useState('content');
      const [noteMicTestStatus, setNoteMicTestStatus] = React.useState('idle');
      const [noteMicTestAudioUrl, setNoteMicTestAudioUrl] = React.useState('');
      const [noteMicTestError, setNoteMicTestError] = React.useState('');
      const newNoteCategoryInputRef = React.useRef(null);
      const noteCategoryInputRef = React.useRef(null);
      const noteTitleInputRef = React.useRef(null);
      const noteContentInputRef = React.useRef(null);
      const noteSearchInputRef = React.useRef(null);
      const noteVoiceRecognitionRef = React.useRef(null);
      const noteVoiceFieldRef = React.useRef(null);
      const noteVoiceTargetFieldRef = React.useRef('content');
      const noteVoiceShouldStopRef = React.useRef(false);
      const noteVoiceRestartTimeoutRef = React.useRef(null);
      const noteVoiceSelectionRef = React.useRef(null);
      const noteMicTestStreamRef = React.useRef(null);
      const noteMicTestRecorderRef = React.useRef(null);
      const noteMicTestTimeoutRef = React.useRef(null);
      const noteMicTestChunksRef = React.useRef([]);
      const noteMicTestAudioUrlRef = React.useRef('');
      const noteMicTestRequestIdRef = React.useRef(0);
      const [filterNoteCategory, setFilterNoteCategory] = React.useState('全部');
      const [noteSearchQuery, setNoteSearchQuery] = React.useState('');
      const [editingNoteId, setEditingNoteId] = React.useState(null);
      const [showNoteDiscardDialog, setShowNoteDiscardDialog] = React.useState(false);
      const [noteConfirmation, setNoteConfirmation] = React.useState(null);

      const defaultMilestones = [
        { id: 1, text: '俯臥（趴著）時能短暫抬起頭部 45 度 (矯正 1-2 個月)', done: false },
        { id: 2, text: '眼神能跟隨視線移動或關注黑白卡 10 秒 (矯正 1-2 個月)', done: false },
        { id: 3, text: '聽到大人溫柔說話會停止哭泣或發出咕嚕聲 (矯正 2 個月)', done: false },
        { id: 4, text: '手掌能由緊握逐漸放鬆，雙手偶爾碰觸 (矯正 2-3 個月)', done: false },
      ];
      const [milestones, setMilestones] = React.useState(() => {
        const saved = localStorage.getItem('sun_baby_milestones_v1');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) return parsed;
          } catch (e) {}
        }
        return defaultMilestones;
      });
      const [showMilestoneModal, setShowMilestoneModal] = React.useState(false);
      const [editingMilestoneId, setEditingMilestoneId] = React.useState(null);
      const [milestoneText, setMilestoneText] = React.useState('');
      const [showEditProfileModal, setShowEditProfileModal] = React.useState(false);
      const [editFormData, setEditFormData] = React.useState({ ...babyInfo });
      const [profileTransferMode, setProfileTransferMode] = React.useState('');
      const [profileTransferQr, setProfileTransferQr] = React.useState('');
      const [profileTransferCode, setProfileTransferCode] = React.useState('');
      const [profileTransferExpiresAt, setProfileTransferExpiresAt] = React.useState(0);
      const [profileTransferNow, setProfileTransferNow] = React.useState(Date.now());
      const [profileTransferShowCode, setProfileTransferShowCode] = React.useState(false);
      const [profileTransferInput, setProfileTransferInput] = React.useState('');
      const [profileTransferPayload, setProfileTransferPayload] = React.useState('');
      const [profileTransferPreview, setProfileTransferPreview] = React.useState(null);
      const [profileTransferError, setProfileTransferError] = React.useState('');
      const profileTransferVideoRef = React.useRef(null);
      const [pastedJson, setPastedJson] = React.useState('');
      const profileTransferRemainingSeconds = Math.max(0, Math.ceil((profileTransferExpiresAt - profileTransferNow) / 1000));
      const profileTransferExpired = profileTransferExpiresAt <= profileTransferNow;
      const profileTransferCountdown = profileTransferExpired
        ? 'QR Code 與轉移碼已失效，請重新產生。'
        : `剩餘有效時間：${String(Math.floor(profileTransferRemainingSeconds / 60)).padStart(2, '0')}:${String(profileTransferRemainingSeconds % 60).padStart(2, '0')}`;

      React.useEffect(() => {
        if (profileTransferMode !== 'export' || !profileTransferExpiresAt) return undefined;
        const timer = window.setInterval(() => setProfileTransferNow(Date.now()), 1000);
        return () => window.clearInterval(timer);
      }, [profileTransferMode, profileTransferExpiresAt]);

      React.useEffect(() => {
        if (profileTransferMode !== 'scan') return undefined;
        let active = true;
        let stream = null;
        let frameId = null;
        let lastScanAt = 0;
        const video = profileTransferVideoRef.current;

        const stopStream = () => {
          if (stream) stream.getTracks().forEach(track => track.stop());
          if (video) video.srcObject = null;
        };

        const scanFrame = canvas => {
          if (!active || !video || video.readyState < 2 || !video.videoWidth) {
            if (active) frameId = requestAnimationFrame(() => scanFrame(canvas));
            return;
          }
          const now = performance.now();
          if (now - lastScanAt < 200) {
            frameId = requestAnimationFrame(() => scanFrame(canvas));
            return;
          }
          lastScanAt = now;
          const width = Math.min(video.videoWidth, 960);
          const scale = width / video.videoWidth;
          canvas.width = width;
          canvas.height = Math.round(video.videoHeight * scale);
          const context = canvas.getContext('2d', { willReadFrequently: true });
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
          const result = window.jsQR(imageData.data, imageData.width, imageData.height);
          if (result) {
            if (result.data.length <= 4096) {
              setProfileTransferPayload(result.data);
              setProfileTransferInput('');
              setProfileTransferError('');
              setProfileTransferMode('code');
            } else {
              setProfileTransferError('QR Code 資料過長，請使用寶寶基本資料轉移碼。');
              frameId = requestAnimationFrame(() => scanFrame(canvas));
            }
            return;
          }
          frameId = requestAnimationFrame(() => scanFrame(canvas));
        };

        const startCamera = async () => {
          await loadLocalScript('./js/jsQR.js', () => typeof window.jsQR === 'function');
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('此瀏覽器無法使用相機，請改用 QR Code 圖片匯入。');
          }
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: 'environment' } },
            audio: false
          });
          if (!active) {
            stopStream();
            return;
          }
          if (!video) throw new Error('找不到相機預覽畫面。');
          video.srcObject = stream;
          await video.play();
          const canvas = document.createElement('canvas');
          scanFrame(canvas);
        };

        startCamera().catch(error => {
          if (active) {
            setProfileTransferError(error.name === 'NotAllowedError'
              ? '相機權限未開啟；請允許相機，或改用 QR Code 圖片匯入。'
              : `無法啟動相機：${error.message}`);
          }
        });

        return () => {
          active = false;
          if (frameId !== null) cancelAnimationFrame(frameId);
          stopStream();
        };
      }, [profileTransferMode]);
      const LEGACY_BACKUP_STORAGE_KEYS = [
        'sun_baby_recent_auto_backups_v1',
        'sun_baby_advanced_restore_enabled_v1',
        'sun_baby_emergency_snapshot_v1',
        AUTO_RESTORE_POINTS_STORAGE_KEY,
        AUTO_RESTORE_ON_STARTUP_STORAGE_KEY,
        HEADER_CLOCK_SETTINGS_STORAGE_KEY
      ];
      const APP_STORAGE_KEYS = [
        'sun_baby_profile_v5',
        'sun_baby_growth_history_v1',
        'sun_baby_logs_v1',
        'sun_baby_care_reminders_v1',
        CARE_CALENDAR_EVENTS_STORAGE_KEY,
        CARE_REMINDERS_ENABLED_STORAGE_KEY,
        CARE_REMINDER_FORM_DRAFT_STORAGE_KEY,
        'sun_baby_vaccination_logs_v1',
        'sun_baby_solid_food_logs_v1',
        VACCINE_NAME_SUGGESTIONS_STORAGE_KEY,
        FOOD_NAME_SUGGESTIONS_STORAGE_KEY,
        CARE_CALENDAR_NAME_SUGGESTIONS_STORAGE_KEY,
        CARE_REMINDER_TITLE_SUGGESTIONS_STORAGE_KEY,
        NOTE_TITLE_SUGGESTIONS_STORAGE_KEY,
        NOTE_CATEGORY_SUGGESTIONS_STORAGE_KEY,
        CUSTOM_MILK_TYPE_SUGGESTIONS_STORAGE_KEY,
        CUSTOM_FEEDING_METHOD_SUGGESTIONS_STORAGE_KEY,
        CUSTOM_TEMPERATURE_METHOD_SUGGESTIONS_STORAGE_KEY,
        VACCINATION_LOCATION_SUGGESTIONS_STORAGE_KEY,
        CUSTOM_DOSE_UNIT_SUGGESTIONS_STORAGE_KEY,
        'sun_baby_doctor_notes_v1',
        doctorNoteCategoryStorageKey,
        'sun_baby_doctor_visit_summary_v1',
        'sun_baby_notes_v1',
        NOTEBOOK_FORM_DRAFT_STORAGE_KEY,
        'sun_baby_note_categories_v1',
        noteCategoryStorageKey,
        'sun_baby_milestones_v1',
        'sun_baby_night_mode_v1',
        'sun_baby_theme_mode_v1',
        'sun_baby_pdf_export_options_v1',
        'sun_baby_growth_chart_options_v1',
        BLESSING_CARD_DRAFT_STORAGE_KEY,
        WELCOME_STATE_STORAGE_KEY,
        ...LEGACY_BACKUP_STORAGE_KEYS
      ];
      React.useEffect(() => {
        if (!showWelcomeModal) return;
        try {
          if (localStorage.getItem(WELCOME_STATE_STORAGE_KEY) === null) {
            localStorage.setItem(WELCOME_STATE_STORAGE_KEY, 'pending');
          }
        } catch (error) {
          console.error('Failed to save pending welcome window state:', error);
        }
      }, [showWelcomeModal]);
      const STORAGE_LIMIT_BYTES = 5 * 1024 * 1024;
      const STORAGE_WARNING_BYTES = Math.round(STORAGE_LIMIT_BYTES * 0.8);

      const getStorageUsageCategory = key => {
        if (key === 'sun_baby_profile_v5') return 'profile';
        if (key === 'sun_baby_growth_history_v1') return 'growth';
        if (key === 'sun_baby_logs_v1' || key === 'sun_baby_vaccination_logs_v1' || key === 'sun_baby_solid_food_logs_v1') return 'careLogs';
        if (key.includes('suggestions')) return 'suggestions';
        if (key.includes('care_calendar') || key.includes('care_reminder')) return 'calendar';
        if (
          key === 'sun_baby_doctor_notes_v1'
          || key === doctorNoteCategoryStorageKey
          || key === 'sun_baby_doctor_visit_summary_v1'
          || key === 'sun_baby_notes_v1'
          || key === NOTEBOOK_FORM_DRAFT_STORAGE_KEY
          || key === 'sun_baby_note_categories_v1'
          || key === noteCategoryStorageKey
        ) return 'notes';
        if (key === 'sun_baby_milestones_v1') return 'milestones';
        return 'other';
      };

      const calculateStorageUsage = () => {
        const categories = [
          { id: 'profile', label: '寶寶基本資料', bytes: 0 },
          { id: 'growth', label: '成長測量紀錄', bytes: 0 },
          { id: 'careLogs', label: '照護日誌與健康紀錄', bytes: 0 },
          { id: 'calendar', label: '行事曆與照護提醒', bytes: 0 },
          { id: 'notes', label: '看診備忘與筆記本', bytes: 0 },
          { id: 'milestones', label: '發展里程碑', bytes: 0 },
          { id: 'suggestions', label: '輸入建議', bytes: 0 },
          { id: 'other', label: '其他設定與資料', bytes: 0 }
        ];
        for (let index = 0; index < localStorage.length; index += 1) {
          const key = localStorage.key(index);
          if (!key) continue;
          const value = localStorage.getItem(key) || '';
          const category = categories.find(item => item.id === getStorageUsageCategory(key));
          category.bytes += key.length + value.length;
        }
        const bytes = categories.reduce((total, category) => total + category.bytes, 0);
        const percent = Math.min(100, (bytes / STORAGE_LIMIT_BYTES) * 100);
        return {
          bytes,
          percent: percent > 0 && percent < 0.01 ? '0.01' : percent.toFixed(2),
          categories: categories.filter(category => category.bytes > 0)
        };
      };

      const formatStorageUsage = (bytes) => `${(bytes / 1024).toFixed(2)} KB`;

      const refreshStorageUsage = () => {
        const usage = calculateStorageUsage();
        setStorageUsage(usage);
        return usage;
      };

      const handleRefreshStorageUsage = () => {
        console.log("LocalStorage 重新計算中...");
        const usage = refreshStorageUsage();
        const size = Number((usage.bytes / 1024).toFixed(2));
        console.log("計算完成，當前大小為：", size);
        showToast(`✅ 已重新計算，本機儲存空間目前使用率約 ${usage.percent}%`);
        return usage;
      };

      const handleOpenBlessingCardModal = () => {
        setBlessingCardTheme(savedBlessingCardDraft.theme);
        setBlessingCardBabyName(savedBlessingCardDraft.babyName);
        setBlessingCardMessage(savedBlessingCardDraft.message);
        setShowBlessingCardModal(true);
      };

      const handleDiscardBlessingCardDraft = () => {
        setBlessingCardTheme(savedBlessingCardDraft.theme);
        setBlessingCardBabyName(savedBlessingCardDraft.babyName);
        setBlessingCardMessage(savedBlessingCardDraft.message);
        setShowBlessingCardModal(false);
      };

      const handleRequestCloseBlessingCardModal = () => {
        const currentDraft = {
          theme: blessingCardTheme,
          babyName: blessingCardBabyName,
          message: blessingCardMessage
        };
        if (JSON.stringify(currentDraft) !== JSON.stringify(savedBlessingCardDraft)) {
          requestUnsavedChangeConfirmation(
            handleDiscardBlessingCardDraft,
            '放棄後會清除這次尚未儲存的祝福卡片內容，已儲存的設定不受影響。要繼續編輯嗎？',
            {
              title: '祝福卡片製作',
              cancelLabel: '繼續編輯',
              confirmLabel: '放棄修改'
            }
          );
          return;
        }
        setShowBlessingCardModal(false);
      };

      const handleSaveBlessingCardDraft = () => {
        const draft = {
          theme: blessingCardTheme,
          babyName: blessingCardBabyName,
          message: blessingCardMessage
        };
        if (!safeSetStorageItem(BLESSING_CARD_DRAFT_STORAGE_KEY, JSON.stringify(draft))) return;
        setSavedBlessingCardDraft(draft);
        setShowBlessingCardModal(false);
        showToast('✅ 祝福卡片內容已儲存。');
      };

      const handleDownloadBlessingCard = () => {
        const canvas = blessingCardCanvasRef.current;
        if (!canvas) {
          showToast('❌ 祝福卡片尚未準備完成，請稍後再試。');
          return;
        }
        try {
          canvas.toBlob(blob => {
            if (!blob || blob.type !== 'image/jpeg') {
              showToast('❌ 無法產生 JPG，請使用較新版本的瀏覽器再試。');
              return;
            }
            const downloadUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            const today = new Date();
            const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
            link.download = `巴掌小太陽-祝福卡片-${localDate}.jpg`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
            showToast('✅ 祝福卡片 JPG 已下載。');
          }, 'image/jpeg', 0.92);
        } catch (error) {
          console.error('Failed to create blessing card JPG:', error);
          showToast('❌ 祝福卡片下載失敗，請稍後再試。');
        }
      };

      const ensureStorageCapacityForNewData = () => {
        const usage = refreshStorageUsage();
        if (usage.bytes < STORAGE_LIMIT_BYTES) return true;
        setShowStorageManagerModal(true);
        showToast('⚠️ 儲存空間已滿，新增資料已暫停');
        return false;
      };

      React.useEffect(() => {
        LEGACY_BACKUP_STORAGE_KEYS.forEach((key) => {
          try { localStorage.removeItem(key); } catch (error) { console.error('Failed to remove legacy storage key:', key, error); }
        });
      }, []);

      React.useEffect(() => {
        const root = document.documentElement;
        const setPointerModality = () => {
          root.dataset.focusModality = 'pointer';
        };
        const setKeyboardModality = (event) => {
          if (event.key === 'Tab') root.dataset.focusModality = 'keyboard';
        };
        root.dataset.focusModality = 'pointer';
        window.addEventListener('pointerdown', setPointerModality, true);
        window.addEventListener('keydown', setKeyboardModality, true);
        return () => {
          window.removeEventListener('pointerdown', setPointerModality, true);
          window.removeEventListener('keydown', setKeyboardModality, true);
        };
      }, []);

      React.useEffect(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleSystemColorChange = event => {
          setSystemPrefersDark(event.matches);
          if (themeMode === 'system') {
            try {
              localStorage.setItem('sun_baby_night_mode_v1', String(event.matches));
            } catch (error) {
              console.error('Failed to save system color preference:', error);
            }
          }
        };
        setSystemPrefersDark(mediaQuery.matches);
        if (typeof mediaQuery.addEventListener === 'function') {
          mediaQuery.addEventListener('change', handleSystemColorChange);
          return () => mediaQuery.removeEventListener('change', handleSystemColorChange);
        }
        mediaQuery.addListener(handleSystemColorChange);
        return () => mediaQuery.removeListener(handleSystemColorChange);
      }, [themeMode]);

      React.useEffect(() => {
        if (typeof window === 'undefined') return;
        const handleViewportChange = () => setIsMobileViewport(window.innerWidth < 640);
        handleViewportChange();
        window.addEventListener('resize', handleViewportChange);
        return () => window.removeEventListener('resize', handleViewportChange);
      }, []);

      React.useEffect(() => {
        if (!showBlessingCardModal) return;
        const canvas = blessingCardCanvasRef.current;
        const context = canvas?.getContext('2d');
        if (!context) {
          console.error('Unable to render blessing card preview.');
          return;
        }
        const themes = {
          sunshine: { background: '#FFFBEB', accent: '#F59E0B', accentLight: '#FEF3C7', text: '#78350F' },
          blossom: { background: '#FDF2F8', accent: '#EC4899', accentLight: '#FCE7F3', text: '#831843' },
          sky: { background: '#F0F9FF', accent: '#0EA5E9', accentLight: '#E0F2FE', text: '#0C4A6E' }
        };
        const theme = themes[blessingCardTheme] || themes.sunshine;
        const width = canvas.width;
        const height = canvas.height;
        context.clearRect(0, 0, width, height);
        context.fillStyle = theme.background;
        context.fillRect(0, 0, width, height);
        context.strokeStyle = theme.accent;
        context.lineWidth = 8;
        context.strokeRect(42, 42, width - 84, height - 84);
        context.lineWidth = 3;
        context.strokeRect(62, 62, width - 124, height - 124);
        context.fillStyle = theme.accentLight;
        context.beginPath();
        context.arc(width / 2, 230, 92, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = theme.accent;
        context.lineWidth = 7;
        for (let ray = 0; ray < 12; ray += 1) {
          const angle = (Math.PI * 2 * ray) / 12;
          context.beginPath();
          context.moveTo(width / 2 + Math.cos(angle) * 112, 230 + Math.sin(angle) * 112);
          context.lineTo(width / 2 + Math.cos(angle) * 138, 230 + Math.sin(angle) * 138);
          context.stroke();
        }
        context.fillStyle = theme.accent;
        context.beginPath();
        context.arc(width / 2, 230, 54, 0, Math.PI * 2);
        context.fill();
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillStyle = theme.text;
        context.font = 'bold 52px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
        context.fillText('給小小的你', width / 2, 450);
        context.font = 'bold 42px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
        context.fillText(blessingCardBabyName.trim() || '親愛的小寶貝', width / 2, 555, 820);
        context.font = '38px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
        const wrapParagraph = paragraph => {
          const lines = [];
          let line = '';
          Array.from(paragraph).forEach(character => {
            const candidate = line + character;
            if (line && context.measureText(candidate).width > 800) {
              lines.push(line);
              line = character;
            } else {
              line = candidate;
            }
          });
          lines.push(line);
          return lines;
        };
        const messageLines = blessingCardMessage.split('\n').flatMap(wrapParagraph);
        const visibleMessageLines = messageLines.slice(0, 6);
        if (messageLines.length > visibleMessageLines.length) {
          visibleMessageLines[visibleMessageLines.length - 1] = `${visibleMessageLines[visibleMessageLines.length - 1].slice(0, -1)}…`;
        }
        visibleMessageLines.forEach((line, index) => {
          context.fillText(line, width / 2, 710 + index * 64, 820);
        });
        context.font = '28px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
        context.fillText('每一份成長，都值得溫柔珍藏', width / 2, 1110);
        const today = new Date();
        const dateText = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;
        context.font = '26px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
        context.fillText(dateText, width / 2, 1180);
      }, [showBlessingCardModal, blessingCardTheme, blessingCardBabyName, blessingCardMessage]);

      React.useEffect(() => {
        if (!showThemeMenu) return;
        const dismissThemeMenu = event => {
          if (event && (
            themeMenuTriggerRef.current?.contains(event.target)
            || themeMenuRef.current?.contains(event.target)
          )) return;
          setShowThemeMenu(false);
        };
        const handlePointerDown = event => dismissThemeMenu(event);
        const handleViewportChange = () => dismissThemeMenu();
        document.addEventListener('pointerdown', handlePointerDown);
        window.addEventListener('resize', handleViewportChange);
        window.addEventListener('scroll', handleViewportChange, true);
        firstThemeMenuItemRef.current?.focus();
        return () => {
          document.removeEventListener('pointerdown', handlePointerDown);
          window.removeEventListener('resize', handleViewportChange);
          window.removeEventListener('scroll', handleViewportChange, true);
        };
      }, [showThemeMenu]);

      React.useEffect(() => {
        const usage = refreshStorageUsage();
        const nextLevel = usage.bytes >= STORAGE_LIMIT_BYTES ? 2 : usage.bytes >= STORAGE_WARNING_BYTES ? 1 : 0;
        if (nextLevel > storageWarningLevelRef.current && nextLevel > 0) {
          setShowStorageManagerModal(true);
        }
        storageWarningLevelRef.current = nextLevel;
      }, [babyInfo, growthHistory, logs, doctorNotes, doctorVisitSummary, notes, noteCategories, milestones, careCalendarEvents]);

      const clearAppStorageData = () => {
        APP_STORAGE_KEYS.forEach((key) => {
          try { localStorage.removeItem(key); } catch (error) { console.error('Failed to remove key:', key, error); }
        });
        resetCareReminderFormDraft();
        clearNotebookFormDraft();
        setAreCareRemindersEnabled(true);
        setThemeMode('light');
        setPdfExportOptions(DEFAULT_PDF_EXPORT_OPTIONS);
        setPdfExportDraft(DEFAULT_PDF_EXPORT_OPTIONS);
        setGrowthChartOptions(DEFAULT_GROWTH_CHART_OPTIONS);
        setSavedBlessingCardDraft({ ...DEFAULT_BLESSING_CARD_DRAFT });
        setBlessingCardTheme(DEFAULT_BLESSING_CARD_DRAFT.theme);
        setBlessingCardBabyName(DEFAULT_BLESSING_CARD_DRAFT.babyName);
        setBlessingCardMessage(DEFAULT_BLESSING_CARD_DRAFT.message);
      };

      const safeSetStorageItem = (key, value) => {
        try {
          localStorage.setItem(key, value);
          return true;
        } catch (error) {
          console.error('Storage quota exceeded while saving', key, error);
          showToast('❌ 本機儲存空間不足，資料未儲存。請釋出空間後再試。');
          return false;
        }
      };

      React.useEffect(() => {
        if (babyInfo.gender) setSelectedGender(babyInfo.gender);
      }, [babyInfo.gender]);

      const getLatestGrowthMeasurements = () => {
        const sortedHistory = [...growthHistory]
          .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
        return {
          weight: sortedHistory.find(item => typeof item.weight !== 'undefined' && item.weight !== null),
          height: sortedHistory.find(item => typeof item.height !== 'undefined' && item.height !== null),
          head: sortedHistory.find(item => typeof item.head !== 'undefined' && item.head !== null)
        };
      };

      React.useEffect(() => {
        const { weight: latestWeight, height: latestHeight, head: latestHead } = getLatestGrowthMeasurements();
        setBabyInfo(previous => {
          let updated = previous;
          if (latestWeight && previous.currentWeight !== latestWeight.weight) {
            updated = { ...updated, currentWeight: latestWeight.weight };
          }
          if (latestHeight && previous.currentHeight !== latestHeight.height) {
            updated = { ...updated, currentHeight: latestHeight.height };
          }
          if (latestHead && previous.currentHead !== latestHead.head) {
            updated = { ...updated, currentHead: latestHead.head };
          }
          return updated;
        });
      }, [growthHistory]);

      // If initializer set a transient fix notice, show it once after mount
      React.useEffect(() => {
        try {
          if (typeof window !== 'undefined' && window.__sun_profile_fix_notice) {
            showToast(window.__sun_profile_fix_notice);
            try { delete window.__sun_profile_fix_notice; } catch (e) { window.__sun_profile_fix_notice = null; }
          }
        } catch (e) {}
      }, []);

      React.useEffect(() => {
        safeSetStorageItem('sun_baby_profile_v5', JSON.stringify(babyInfo));
      }, [babyInfo]);

      React.useEffect(() => {
        safeSetStorageItem('sun_baby_growth_history_v1', JSON.stringify(growthHistory));
      }, [growthHistory]);

      React.useEffect(() => {
        safeSetStorageItem('sun_baby_logs_v1', JSON.stringify(logs));
      }, [logs]);

      React.useEffect(() => {
        safeSetStorageItem('sun_baby_care_reminders_v1', JSON.stringify(careReminders));
      }, [careReminders]);

      React.useEffect(() => {
        safeSetStorageItem(CARE_CALENDAR_EVENTS_STORAGE_KEY, JSON.stringify(careCalendarEvents));
      }, [careCalendarEvents]);

      React.useEffect(() => {
        safeSetStorageItem(CARE_REMINDERS_ENABLED_STORAGE_KEY, String(areCareRemindersEnabled));
      }, [areCareRemindersEnabled]);

      React.useEffect(() => {
        if (!isReminderFormDraftDirty) return;
        safeSetStorageItem(CARE_REMINDER_FORM_DRAFT_STORAGE_KEY, JSON.stringify({
          title: reminderTitle,
          dateTime: reminderDateTime,
          editingReminderId,
          repeatReminder,
          repeatIntervalValue,
          repeatIntervalUnit,
          showReminderForm
        }));
      }, [
        isReminderFormDraftDirty,
        reminderTitle,
        reminderDateTime,
        editingReminderId,
        repeatReminder,
        repeatIntervalValue,
        repeatIntervalUnit,
        showReminderForm
      ]);

      React.useEffect(() => {
        const refreshReminderNow = () => setReminderNow(Date.now());
        const handleVisibilityChange = () => {
          if (document.visibilityState === 'visible') refreshReminderNow();
        };
        const timer = setInterval(refreshReminderNow, 30000);
        window.addEventListener('focus', refreshReminderNow);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
          clearInterval(timer);
          window.removeEventListener('focus', refreshReminderNow);
          document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
      }, []);

      React.useEffect(() => {
        if (!areCareRemindersEnabled) return;
        const dueReminders = careReminders.filter(reminder => {
          const notificationTime = getCareReminderNotificationTime(reminder);
          const repeatInterval = getCareReminderRepeatInterval(reminder);
          const alreadyNotified = repeatInterval !== null
            ? repeatedReminderToastTimesRef.current.get(reminder.id) === notificationTime
            : notifiedReminderIdsRef.current.has(reminder.id);
          return notificationTime <= reminderNow && !alreadyNotified;
        });
        dueReminders.forEach(reminder => {
          const repeatInterval = getCareReminderRepeatInterval(reminder);
          let nextRepeatToastAt = null;
          if (repeatInterval === null) {
            notifiedReminderIdsRef.current.add(reminder.id);
          } else {
            const notificationTime = getCareReminderNotificationTime(reminder);
            repeatedReminderToastTimesRef.current.set(reminder.id, notificationTime);
            nextRepeatToastAt = new Date(Date.now() + repeatInterval * 60 * 1000).toISOString();
            setCareReminders(prevReminders => prevReminders.map(item => (
              item.id === reminder.id ? { ...item, nextRepeatToastAt } : item
            )));
          }
          if (repeatInterval !== null) {
            showToast(`☀️ 照護提醒：${reminder.title || '照護提醒'}。下一次提醒時間：${formatReminderDateTimeInput(new Date(nextRepeatToastAt)).replace('T', ' ')}`);
          } else {
            showToast(`☀️ 照護提醒：${reminder.title || '照護提醒'}`);
          }
        });
      }, [areCareRemindersEnabled, careReminders, reminderNow]);

      React.useEffect(() => {
        const nextDueAt = careReminders
          .filter(reminder => (
            getCareReminderRepeatInterval(reminder) !== null
            || !notifiedReminderIdsRef.current.has(reminder.id)
          ))
          .map(getCareReminderNotificationTime)
          .filter(timestamp => Number.isFinite(timestamp) && timestamp > reminderNow)
          .sort((a, b) => a - b)[0];
        if (nextDueAt === undefined) return;
        const delay = Math.max(0, Math.min(nextDueAt - Date.now(), 2147483647));
        const timer = setTimeout(() => setReminderNow(Date.now()), delay);
        return () => clearTimeout(timer);
      }, [careReminders, reminderNow]);

      React.useEffect(() => {
        safeSetStorageItem('sun_baby_doctor_notes_v1', JSON.stringify(doctorNotes));
      }, [doctorNotes]);

      React.useEffect(() => {
        safeSetStorageItem('sun_baby_doctor_visit_summary_v1', doctorVisitSummary);
      }, [doctorVisitSummary]);

      React.useEffect(() => {
        safeSetStorageItem('sun_baby_notes_v1', JSON.stringify(notes));
      }, [notes]);

      React.useEffect(() => {
        safeSetStorageItem('sun_baby_note_categories_v1', JSON.stringify(noteCategories));
      }, [noteCategories]);

      React.useEffect(() => {
        safeSetStorageItem(noteCategoryStorageKey, noteCategory);
      }, [noteCategory]);

      React.useEffect(() => {
        if (!isNotebookFormDraftDirty || editingNoteId !== null) return;
        safeSetStorageItem(NOTEBOOK_FORM_DRAFT_STORAGE_KEY, JSON.stringify({
          category: noteCategory,
          isCustomNoteCategory,
          title: noteTitle,
          content: noteContent
        }));
      }, [isNotebookFormDraftDirty, editingNoteId, noteCategory, isCustomNoteCategory, noteTitle, noteContent]);

      React.useEffect(() => {
        safeSetStorageItem('sun_baby_milestones_v1', JSON.stringify(milestones));
      }, [milestones]);

      React.useEffect(() => {
        let hasFixed = false;
        const cleaned = growthHistory.map(item => {
          const sanitized = sanitizeDateStr(item.date);
          if (sanitized !== item.date) {
            hasFixed = true;
          }
          return { ...item, date: sanitized };
        });
        if (hasFixed) {
          setGrowthHistory(cleaned);
          showToast('🔧 已自動修正歷史數據中的日期格式！');
        }
      }, []);

      const buildBackupFileName = (label = '備份', date = new Date()) => {
        const safeName = (babyInfo.name || '寶寶').replace(/[\\/:*?"<>|]/g, '').trim() || '寶寶';
        return `巴掌小太陽_${label}_${safeName}_${formatLocalDateTimeForFileName(date)}.json`;
      };

      const createBackupPayload = () => ({
        appId: 'sun-baby-helper',
        version: '1.3',
        exportTimestamp: new Date().toISOString(),
        babyInfo,
        growthHistory,
        logs,
        careReminders,
        careCalendarEvents,
        careRemindersEnabled: areCareRemindersEnabled,
        blessingCardDraft: savedBlessingCardDraft,
        careReminderFormDraft: isReminderFormDraftDirty ? {
          title: reminderTitle,
          dateTime: reminderDateTime,
          editingReminderId,
          repeatReminder,
          repeatIntervalValue,
          repeatIntervalUnit,
          showReminderForm
        } : null,
        notebookFormDraft: isNotebookFormDraftDirty && editingNoteId === null ? {
          category: noteCategory,
          isCustomNoteCategory,
          title: noteTitle,
          content: noteContent
        } : null,
        vaccinationLogs,
        solidFoodLogs,
        vaccineNameSuggestions,
        foodNameSuggestions,
        careCalendarNameSuggestions,
        careReminderTitleSuggestions,
        notebookTitleSuggestions: noteTitleSuggestions,
        noteCategorySuggestions,
        customMilkTypeSuggestions,
        customFeedingMethodSuggestions,
        customTemperatureMethodSuggestions,
        vaccinationLocationSuggestions,
        customDoseUnitSuggestions,
        nightMode: isNightMode,
        doctorNotes,
        doctorNoteCategory,
        doctorVisitSummary,
        milestones,
        notes,
        noteCategories,
        noteCategory,
        notebook: notes,
        notebookNotes: notes,
        doctorQuestions: doctorNotes,
        pdfExportOptions,
        growthChartOptions,
        themeMode,
        autoRestoreOnStartup: false
      });

      const isBackupRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
      const isBackupRecordArray = value => Array.isArray(value) && value.every(isBackupRecord);
      const isValidBlessingCardDraft = draft => isBackupRecord(draft)
        && ['sunshine', 'blossom', 'sky'].includes(draft.theme)
        && typeof draft.babyName === 'string'
        && draft.babyName.length <= 20
        && typeof draft.message === 'string'
        && draft.message.length <= 120;

      const isSupportedBackup = backupData => {
        if (!isBackupRecord(backupData)) return false;

        const hasOwn = key => Object.prototype.hasOwnProperty.call(backupData, key);
        const hasCurrentIdentity = backupData.appId === 'sun-baby-helper' && backupData.version === '1.3';
        const legacySignatureFields = [
          'careReminders',
          'careCalendarEvents',
          'vaccinationLogs',
          'solidFoodLogs',
          'doctorNotes',
          'doctorQuestions',
          'doctorVisitSummary',
          'milestones',
          'noteCategories',
          'notebookNotes'
        ];
        const hasLegacyIdentity = !hasOwn('appId')
          && typeof backupData.version === 'string'
          && typeof backupData.exportTimestamp === 'string'
          && isBackupRecord(backupData.babyInfo)
          && isBackupRecordArray(backupData.growthHistory)
          && isBackupRecordArray(backupData.logs)
          && legacySignatureFields.some(hasOwn);
        if (!hasCurrentIdentity && !hasLegacyIdentity) return false;
        if (!isBackupRecord(backupData.babyInfo)
          || !isBackupRecordArray(backupData.growthHistory)
          || !isBackupRecordArray(backupData.logs)) return false;
        if (hasOwn('blessingCardDraft') && !isValidBlessingCardDraft(backupData.blessingCardDraft)) return false;

        const recordArrayFields = [
          'careReminders',
          'careCalendarEvents',
          'vaccinationLogs',
          'solidFoodLogs',
          'doctorNotes',
          'doctorQuestions',
          'milestones',
          'notes',
          'notebook',
          'notebookNotes'
        ];
        if (recordArrayFields.some(key => hasOwn(key) && !isBackupRecordArray(backupData[key]))) return false;
        if (hasOwn('careCalendarEvents')
          && (!Array.isArray(backupData.careCalendarEvents)
            || !backupData.careCalendarEvents.every(isValidCareCalendarEvent))) return false;
        if (hasOwn('careRemindersEnabled') && typeof backupData.careRemindersEnabled !== 'boolean') return false;
        if (hasOwn('autoRestoreOnStartup') && typeof backupData.autoRestoreOnStartup !== 'boolean') return false;
        if (hasOwn('careReminderFormDraft')
          && backupData.careReminderFormDraft !== null
          && !isValidCareReminderFormDraft(backupData.careReminderFormDraft)) return false;
        if (hasOwn('notebookFormDraft')
          && backupData.notebookFormDraft !== null
          && !isValidNotebookFormDraft(backupData.notebookFormDraft)) return false;
        if (INPUT_SUGGESTION_BACKUP_FIELDS.some(key => (
          hasOwn(key)
          && (!Array.isArray(backupData[key]) || !backupData[key].every(value => typeof value === 'string'))
        ))) return false;
        if (hasOwn('noteCategories') && (!Array.isArray(backupData.noteCategories)
          || !backupData.noteCategories.every(category => typeof category === 'string'))) return false;
        if (hasOwn('noteCategory') && typeof backupData.noteCategory !== 'string') return false;
        if (hasOwn('doctorNoteCategory') && typeof backupData.doctorNoteCategory !== 'string') return false;
        if (hasOwn('nightMode') && typeof backupData.nightMode !== 'boolean') return false;
        if (hasOwn('themeMode') && !['light', 'dark', 'system'].includes(backupData.themeMode)) return false;
        if (hasOwn('headerClockSettings')) {
          const settings = backupData.headerClockSettings;
          if (!isBackupRecord(settings)
            || (Object.prototype.hasOwnProperty.call(settings, 'visible') && typeof settings.visible !== 'boolean')
            || (Object.prototype.hasOwnProperty.call(settings, 'timeFormat') && !['12h', '24h'].includes(settings.timeFormat))
            || (Object.prototype.hasOwnProperty.call(settings, 'showSeconds') && typeof settings.showSeconds !== 'boolean')) return false;
        }
        if (hasOwn('doctorVisitSummary') && typeof backupData.doctorVisitSummary !== 'string') return false;
        if (hasOwn('pdfExportOptions')) {
          const options = backupData.pdfExportOptions;
          if (!isBackupRecord(options)) return false;
          if (['profile', 'growth', 'growthRecords', 'growthChart', 'milestones', 'todayMilkProgress', 'careReminders', 'careCalendar', 'careLogs', 'doctor', 'notes', 'encryptPdf', 'showExportTime', 'showPageNumbers', 'showEstimatedPageCount']
            .some(key => Object.prototype.hasOwnProperty.call(options, key) && typeof options[key] !== 'boolean')) return false;
          if (Object.prototype.hasOwnProperty.call(options, 'careLogTypes')
            && (!isBackupRecord(options.careLogTypes)
              || Object.entries(options.careLogTypes).some(([key, value]) => (
                (key !== 'other' && !Object.prototype.hasOwnProperty.call(DEFAULT_PDF_EXPORT_OPTIONS.careLogTypes, key))
                || typeof value !== 'boolean'
              )))) return false;
          if (Object.prototype.hasOwnProperty.call(options, 'range')
            && !['all', '7', '30', '90', 'custom'].includes(options.range)) return false;
          if (['startDate', 'endDate']
            .some(key => Object.prototype.hasOwnProperty.call(options, key) && typeof options[key] !== 'string')) return false;
        }
        if (hasOwn('growthChartOptions')) {
          const options = backupData.growthChartOptions;
          if (!isBackupRecord(options)) return false;
          if (['showPercentiles', 'showZeroBaseline', 'useChronoAxis']
            .some(key => Object.prototype.hasOwnProperty.call(options, key) && typeof options[key] !== 'boolean')) return false;
        }
        return true;
      };

      const createBackupStorageEntries = backupData => {
        const entries = [];
        const addEntry = (key, value) => entries.push([key, typeof value === 'string' ? value : JSON.stringify(value)]);
        const hasOwn = key => Object.prototype.hasOwnProperty.call(backupData, key);
        const cleanedProfile = { ...backupData.babyInfo };
        if (cleanedProfile.birthDate) cleanedProfile.birthDate = sanitizeDateStr(cleanedProfile.birthDate);
        if (cleanedProfile.dueDate) cleanedProfile.dueDate = sanitizeDateStr(cleanedProfile.dueDate);

        addEntry('sun_baby_profile_v5', cleanedProfile);
        addEntry('sun_baby_growth_history_v1', backupData.growthHistory.map(item => ({
          ...item,
          date: sanitizeDateStr(item.date)
        })));
        addEntry('sun_baby_logs_v1', backupData.logs);
        addEntry('sun_baby_care_reminders_v1', Array.isArray(backupData.careReminders)
          ? backupData.careReminders.filter(isValidCareReminder)
          : []);
        addEntry(CARE_CALENDAR_EVENTS_STORAGE_KEY, Array.isArray(backupData.careCalendarEvents)
          ? backupData.careCalendarEvents.filter(isValidCareCalendarEvent)
          : []);
        addEntry(CARE_REMINDERS_ENABLED_STORAGE_KEY, hasOwn('careRemindersEnabled')
          ? backupData.careRemindersEnabled
          : true);
        addEntry(CARE_REMINDER_FORM_DRAFT_STORAGE_KEY, backupData.careReminderFormDraft || null);
        addEntry(BLESSING_CARD_DRAFT_STORAGE_KEY, normalizeBlessingCardDraft(
          isValidBlessingCardDraft(backupData.blessingCardDraft)
            ? backupData.blessingCardDraft
            : DEFAULT_BLESSING_CARD_DRAFT
        ));
        addEntry('sun_baby_doctor_visit_summary_v1', typeof backupData.doctorVisitSummary === 'string' ? backupData.doctorVisitSummary : '');
        const restoredThemeMode = ['light', 'dark', 'system'].includes(backupData.themeMode)
          ? backupData.themeMode
          : typeof backupData.nightMode === 'boolean'
            ? backupData.nightMode ? 'dark' : 'light'
            : 'light';
        const restoredNightMode = typeof backupData.nightMode === 'boolean'
          ? backupData.nightMode
          : restoredThemeMode === 'dark';
        const restoredPdfExportOptions = isBackupRecord(backupData.pdfExportOptions)
          ? normalizePdfExportOptions(backupData.pdfExportOptions)
          : { ...DEFAULT_PDF_EXPORT_OPTIONS };
        const restoredGrowthChartOptions = {
          ...DEFAULT_GROWTH_CHART_OPTIONS,
          ...(isBackupRecord(backupData.growthChartOptions)
            ? Object.fromEntries(Object.entries(backupData.growthChartOptions)
              .filter(([key]) => Object.prototype.hasOwnProperty.call(DEFAULT_GROWTH_CHART_OPTIONS, key)))
            : {})
        };
        const restoredDoctorNotes = Array.isArray(backupData.doctorNotes)
          ? backupData.doctorNotes
          : Array.isArray(backupData.doctorQuestions)
            ? backupData.doctorQuestions
            : [];
        const restoredMilestones = Array.isArray(backupData.milestones)
          ? backupData.milestones
          : defaultMilestones;

        if (isBackupRecord(backupData.pdfExportOptions)) {
          addEntry('sun_baby_pdf_export_options_v1', normalizePdfExportOptions(backupData.pdfExportOptions));
        } else {
          addEntry('sun_baby_pdf_export_options_v1', restoredPdfExportOptions);
        }
        if (hasOwn('growthChartOptions')) {
          addEntry('sun_baby_growth_chart_options_v1', {
            ...DEFAULT_GROWTH_CHART_OPTIONS,
            ...Object.fromEntries(Object.entries(backupData.growthChartOptions)
              .filter(([key]) => Object.prototype.hasOwnProperty.call(DEFAULT_GROWTH_CHART_OPTIONS, key)))
          });
        } else {
          addEntry('sun_baby_growth_chart_options_v1', restoredGrowthChartOptions);
        }
        addEntry('sun_baby_night_mode_v1', String(restoredNightMode));
        addEntry('sun_baby_theme_mode_v1', restoredThemeMode);
        addEntry('sun_baby_vaccination_logs_v1', Array.isArray(backupData.vaccinationLogs) ? backupData.vaccinationLogs : []);
        addEntry('sun_baby_solid_food_logs_v1', Array.isArray(backupData.solidFoodLogs) ? backupData.solidFoodLogs : []);
        addEntry(VACCINE_NAME_SUGGESTIONS_STORAGE_KEY, normalizeInputSuggestions(
          Array.isArray(backupData.vaccineNameSuggestions)
            ? backupData.vaccineNameSuggestions
            : (Array.isArray(backupData.vaccinationLogs) ? backupData.vaccinationLogs : []).map(record => record.vaccineName)
        ));
        addEntry(FOOD_NAME_SUGGESTIONS_STORAGE_KEY, normalizeInputSuggestions(
          Array.isArray(backupData.foodNameSuggestions)
            ? backupData.foodNameSuggestions
            : (Array.isArray(backupData.solidFoodLogs) ? backupData.solidFoodLogs : []).map(record => record.foodName)
        ));
        addEntry(CARE_CALENDAR_NAME_SUGGESTIONS_STORAGE_KEY, normalizeInputSuggestions(
          Array.isArray(backupData.careCalendarNameSuggestions)
            ? backupData.careCalendarNameSuggestions
            : (Array.isArray(backupData.careCalendarEvents) ? backupData.careCalendarEvents : []).map(calendarEvent => calendarEvent.title)
        ));
        addEntry(CARE_REMINDER_TITLE_SUGGESTIONS_STORAGE_KEY, getBackupInputSuggestions(
          backupData,
          'careReminderTitleSuggestions',
          (Array.isArray(backupData.careReminders) ? backupData.careReminders : [])
            .filter(reminder => reminder.title && reminder.title !== '照護提醒')
            .map(reminder => reminder.title)
        ));
        addEntry(CUSTOM_MILK_TYPE_SUGGESTIONS_STORAGE_KEY, getBackupInputSuggestions(
          backupData,
          'customMilkTypeSuggestions',
          (Array.isArray(backupData.logs) ? backupData.logs : [])
            .filter(log => log.type === 'feeding' && log.milkType && !['母乳', '配方奶', '混合'].includes(log.milkType))
            .map(log => log.milkType)
        ));
        addEntry(CUSTOM_FEEDING_METHOD_SUGGESTIONS_STORAGE_KEY, getBackupInputSuggestions(
          backupData,
          'customFeedingMethodSuggestions',
          (Array.isArray(backupData.logs) ? backupData.logs : [])
            .filter(log => log.type === 'feeding' && log.feedingMethod && !['瓶餵', '親餵'].includes(log.feedingMethod))
            .map(log => log.feedingMethod)
        ));
        addEntry(CUSTOM_TEMPERATURE_METHOD_SUGGESTIONS_STORAGE_KEY, getBackupInputSuggestions(
          backupData,
          'customTemperatureMethodSuggestions',
          (Array.isArray(backupData.logs) ? backupData.logs : [])
            .filter(log => log.type === 'temperature' && log.temperatureMethod === 'custom')
            .map(log => log.temperatureMethodCustom)
        ));
        addEntry(VACCINATION_LOCATION_SUGGESTIONS_STORAGE_KEY, getBackupInputSuggestions(
          backupData,
          'vaccinationLocationSuggestions',
          (Array.isArray(backupData.vaccinationLogs) ? backupData.vaccinationLogs : []).map(record => record.location)
        ));
        addEntry(CUSTOM_DOSE_UNIT_SUGGESTIONS_STORAGE_KEY, getBackupInputSuggestions(
          backupData,
          'customDoseUnitSuggestions',
          (Array.isArray(backupData.vaccinationLogs) ? backupData.vaccinationLogs : [])
            .map(record => parseVaccinationDose(record.dose))
            .filter(record => record.doseUnit === 'custom')
            .map(record => record.customDoseUnit)
        ));
        addEntry('sun_baby_doctor_notes_v1', restoredDoctorNotes);
        addEntry(doctorNoteCategoryStorageKey, normalizeDoctorNoteCategorySelection(backupData.doctorNoteCategory));
        addEntry('sun_baby_milestones_v1', restoredMilestones);

        const importedNotebookNotes = Array.isArray(backupData.notes)
          ? backupData.notes
          : Array.isArray(backupData.notebook)
            ? backupData.notebook
            : Array.isArray(backupData.notebookNotes)
              ? backupData.notebookNotes
              : [];
        addEntry(NOTE_TITLE_SUGGESTIONS_STORAGE_KEY, getBackupInputSuggestions(
          backupData,
          'notebookTitleSuggestions',
          importedNotebookNotes
            .filter(note => typeof note?.title === 'string')
            .map(note => note.title)
        ));
        addEntry('sun_baby_notes_v1', importedNotebookNotes);
        addEntry(NOTEBOOK_FORM_DRAFT_STORAGE_KEY, isValidNotebookFormDraft(backupData.notebookFormDraft)
          ? backupData.notebookFormDraft
          : null);
        const restoredNoteCategories = Array.isArray(backupData.noteCategories)
          ? backupData.noteCategories.filter(category => category.trim() && category !== '全部' && category !== '未分類')
          : [...new Set([
              ...defaultNoteCategories,
              ...importedNotebookNotes.map(note => note.category || note.tag).filter(category => typeof category === 'string' && category.trim() && category !== '全部' && category !== '未分類')
            ])];
        addEntry(noteCategoryStorageKey, normalizeNoteCategorySelection(backupData.noteCategory, restoredNoteCategories));
        addEntry(NOTE_CATEGORY_SUGGESTIONS_STORAGE_KEY, getBackupInputSuggestions(
          backupData,
          'noteCategorySuggestions',
          restoredNoteCategories.filter(category => !defaultNoteCategories.includes(category))
        ));
        addEntry('sun_baby_note_categories_v1', restoredNoteCategories);

        return entries;
      };

      const ensureStorageCapacityForBackupImport = entries => {
        const currentBytes = calculateStorageUsage().bytes;
        let replacedBytes = 0;
        let importedBytes = 0;
        entries.forEach(([key, value]) => {
          const currentValue = localStorage.getItem(key);
          if (currentValue !== null) replacedBytes += key.length + currentValue.length;
          importedBytes += key.length + value.length;
        });

        const projectedBytes = currentBytes - replacedBytes + importedBytes;
        if (projectedBytes >= STORAGE_LIMIT_BYTES) return false;

        const additionalBytes = projectedBytes - currentBytes;
        if (additionalBytes <= 0) return true;

        let probeKey = '\u0000';
        while (localStorage.getItem(probeKey) !== null) probeKey += '\u0000';
        try {
          localStorage.setItem(probeKey, 'x'.repeat(Math.max(0, additionalBytes - probeKey.length)));
          return true;
        } catch (error) {
          console.error('Storage quota exceeded while checking backup import capacity:', error);
          return false;
        } finally {
          try {
            localStorage.removeItem(probeKey);
          } catch (error) {
            console.error('Failed to remove backup import capacity check:', error);
          }
        }
      };

      const persistBackupStorageEntries = entries => {
        const updates = entries.map(([key, value]) => ({
          key,
          value,
          previousValue: localStorage.getItem(key)
        }));
        updates.sort((first, second) => {
          const firstGrowth = first.value.length - (first.previousValue === null ? 0 : first.previousValue.length);
          const secondGrowth = second.value.length - (second.previousValue === null ? 0 : second.previousValue.length);
          return firstGrowth - secondGrowth;
        });

        const writtenUpdates = [];
        try {
          updates.forEach(update => {
            localStorage.setItem(update.key, update.value);
            writtenUpdates.push(update);
          });
          return true;
        } catch (error) {
          console.error('Failed to persist backup import:', error);
          let rollbackFailed = false;
          writtenUpdates.reverse().forEach(update => {
            try {
              if (update.previousValue === null) {
                localStorage.removeItem(update.key);
              } else {
                localStorage.setItem(update.key, update.previousValue);
              }
            } catch (rollbackError) {
              rollbackFailed = true;
              console.error('Failed to roll back backup import storage:', update.key, rollbackError);
            }
          });
          if (rollbackFailed) {
            console.error('Backup import storage rollback was incomplete.');
          }
          return false;
        }
      };

      const downloadBackupPayload = (label = '備份', customFileName = null, exportTimestamp = new Date()) => {
        const backupData = createBackupPayload();
        backupData.exportTimestamp = exportTimestamp.toISOString();
        const jsonString = JSON.stringify(backupData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = customFileName || buildBackupFileName(label, exportTimestamp);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return backupData;
      };

      const handleExportBackupJSON = () => {
        const exportTimestamp = new Date();
        const exportTimeText = formatLocalDateTime(exportTimestamp).replace(/  +/, ' ');
        requestUnsavedChangeConfirmation(() => {
          downloadBackupPayload('備份', null, exportTimestamp);
          showToast('✅ 備份檔案已下載成功！');
        }, `即將下載備份檔案（建立時間：${exportTimeText}）。\n\n請確認是否繼續？`, {
          title: '備份與還原',
          cancelLabel: '取消',
          confirmLabel: '確定',
          onCancel: () => showToast('⚠️ 已取消下載備份檔案，未建立備份。'),
          preserveLineBreaks: true
        });
      };

      const handleCopyBackupToClipboard = () => {
        const backupData = createBackupPayload();
        const jsonString = JSON.stringify(backupData, null, 2);

        const textarea = document.createElement('textarea');
        textarea.value = jsonString;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast('📋 備份文字已複製至剪貼簿！');
      };

      const handleImportBackupObj = (backupData) => {
        if (!isSupportedBackup(backupData)) {
          showToast('❌ 這不是巴掌小太陽的有效備份，或備份內容不完整。請確認備份檔案後再試一次。');
          return;
        }

        const storageEntries = createBackupStorageEntries(backupData);
        const backupTimestamp = backupData.exportTimestamp ? new Date(backupData.exportTimestamp) : null;
        const isValidDate = backupTimestamp && !isNaN(backupTimestamp.getTime());
        const backupTimeText = isValidDate
          ? formatLocalDateTime(backupTimestamp)
          : '未知時間';

        const restoreMessage = `即將載入還原檔案（建立時間：${backupTimeText}）。\n\n此動作會覆蓋目前所有資料，請確認是否繼續？`;
        requestUnsavedChangeConfirmation(() => {
        showToast('正在自動檢查本機儲存空間…', 'info');
        setTimeout(() => {
        if (!ensureStorageCapacityForBackupImport(storageEntries)
          || !persistBackupStorageEntries(storageEntries)) {
          setPastedJson('');
          refreshStorageUsage();
          setShowStorageManagerModal(true);
          showToast('⚠️ 本機儲存空間不足或寫入失敗，還原已暫停。');
          return;
        }

        const restoredBlessingCardDraft = normalizeBlessingCardDraft(
          isValidBlessingCardDraft(backupData.blessingCardDraft)
            ? backupData.blessingCardDraft
            : DEFAULT_BLESSING_CARD_DRAFT
        );
        setSavedBlessingCardDraft(restoredBlessingCardDraft);
        setBlessingCardTheme(restoredBlessingCardDraft.theme);
        setBlessingCardBabyName(restoredBlessingCardDraft.babyName);
        setBlessingCardMessage(restoredBlessingCardDraft.message);
        if (['light', 'dark', 'system'].includes(backupData.themeMode)) {
          setThemeMode(backupData.themeMode);
        } else if (typeof backupData.nightMode === 'boolean') {
          setThemeMode(backupData.nightMode ? 'dark' : 'light');
        } else {
          setThemeMode('light');
        }
        const restoredPdfExportOptions = isBackupRecord(backupData.pdfExportOptions)
          ? normalizePdfExportOptions(backupData.pdfExportOptions)
          : { ...DEFAULT_PDF_EXPORT_OPTIONS };
        setPdfExportOptions(restoredPdfExportOptions);
        setPdfExportDraft({ ...restoredPdfExportOptions });
        const restoredGrowthChartOptions = {
          ...DEFAULT_GROWTH_CHART_OPTIONS,
          ...(isBackupRecord(backupData.growthChartOptions)
            ? Object.fromEntries(Object.entries(backupData.growthChartOptions)
              .filter(([key]) => Object.prototype.hasOwnProperty.call(DEFAULT_GROWTH_CHART_OPTIONS, key)))
            : {})
        };
        setGrowthChartOptions(restoredGrowthChartOptions);
        if (backupData.babyInfo) {
          const cleanedProfile = { ...backupData.babyInfo };
          cleanedProfile.birthWeight = normalizeBirthWeightToGrams(cleanedProfile.birthWeight);
          if (cleanedProfile.birthDate) cleanedProfile.birthDate = sanitizeDateStr(cleanedProfile.birthDate);
          if (cleanedProfile.dueDate) cleanedProfile.dueDate = sanitizeDateStr(cleanedProfile.dueDate);
          setBabyInfo(cleanedProfile);
        }

        if (Array.isArray(backupData.growthHistory)) {
          const cleanedHistory = backupData.growthHistory.map(item => ({
            ...item,
            date: sanitizeDateStr(item.date)
          }));
          setGrowthHistory(cleanedHistory);
        }

        if (Array.isArray(backupData.logs)) setLogs(backupData.logs);
        const restoredCareReminders = Array.isArray(backupData.careReminders)
          ? backupData.careReminders.filter(isValidCareReminder)
          : [];
        notifiedReminderIdsRef.current.clear();
        repeatedReminderToastTimesRef.current.clear();
        const dueReminderIds = restoredCareReminders
          .filter(reminder => new Date(reminder.dueAt).getTime() <= Date.now())
          .map(reminder => reminder.id);
        dueReminderIds.forEach(id => notifiedReminderIdsRef.current.add(id));
        setCareReminders(restoredCareReminders);
        const restoredCareCalendarEvents = Array.isArray(backupData.careCalendarEvents)
          ? backupData.careCalendarEvents.filter(isValidCareCalendarEvent)
          : [];
        setCareCalendarEvents(restoredCareCalendarEvents);
        const restoredCareRemindersEnabled = typeof backupData.careRemindersEnabled === 'boolean'
          ? backupData.careRemindersEnabled
          : true;
        setAreCareRemindersEnabled(restoredCareRemindersEnabled);
        const restoredCareReminderFormDraft = isValidCareReminderFormDraft(backupData.careReminderFormDraft)
          ? backupData.careReminderFormDraft
          : null;
        const restoredEditingReminderId = restoredCareReminderFormDraft
          && restoredCareReminders.some(reminder => reminder.id === restoredCareReminderFormDraft.editingReminderId)
          ? restoredCareReminderFormDraft.editingReminderId
          : null;
        setReminderTitle(restoredCareReminderFormDraft ? restoredCareReminderFormDraft.title : '');
        setReminderDateTime(restoredCareReminderFormDraft
          ? restoredCareReminderFormDraft.dateTime
          : getReminderDefaultDateTime());
        setEditingReminderId(restoredEditingReminderId);
        setRepeatReminder(restoredCareReminderFormDraft ? restoredCareReminderFormDraft.repeatReminder : false);
        setRepeatIntervalValue(restoredCareReminderFormDraft
          ? restoredCareReminderFormDraft.repeatIntervalValue
          : '1');
        setRepeatIntervalUnit(restoredCareReminderFormDraft
          ? restoredCareReminderFormDraft.repeatIntervalUnit
          : 'hours');
        setShowReminderForm(restoredCareReminderFormDraft
          ? restoredCareReminderFormDraft.showReminderForm
          : false);
        setIsReminderFormDraftDirty(Boolean(restoredCareReminderFormDraft));
        setHasUnsavedReminderFormChanges(Boolean(restoredCareReminderFormDraft));
        const restoredVaccinationLogs = Array.isArray(backupData.vaccinationLogs) ? backupData.vaccinationLogs : [];
        const restoredSolidFoodLogs = Array.isArray(backupData.solidFoodLogs) ? backupData.solidFoodLogs : [];
        setVaccinationLogs(restoredVaccinationLogs);
        setSolidFoodLogs(restoredSolidFoodLogs);
        setVaccineNameSuggestions(normalizeInputSuggestions(
          Array.isArray(backupData.vaccineNameSuggestions)
            ? backupData.vaccineNameSuggestions
            : restoredVaccinationLogs.map(record => record.vaccineName)
        ));
        setFoodNameSuggestions(normalizeInputSuggestions(
          Array.isArray(backupData.foodNameSuggestions)
            ? backupData.foodNameSuggestions
            : restoredSolidFoodLogs.map(record => record.foodName)
        ));
        setCareCalendarNameSuggestions(normalizeInputSuggestions(
          Array.isArray(backupData.careCalendarNameSuggestions)
            ? backupData.careCalendarNameSuggestions
            : restoredCareCalendarEvents.map(calendarEvent => calendarEvent.title)
        ));
        setCareReminderTitleSuggestions(getBackupInputSuggestions(
          backupData,
          'careReminderTitleSuggestions',
          restoredCareReminders
            .filter(reminder => reminder.title && reminder.title !== '照護提醒')
            .map(reminder => reminder.title)
        ));
        setCustomMilkTypeSuggestions(getBackupInputSuggestions(
          backupData,
          'customMilkTypeSuggestions',
          (Array.isArray(backupData.logs) ? backupData.logs : [])
            .filter(log => log.type === 'feeding' && log.milkType && !['母乳', '配方奶', '混合'].includes(log.milkType))
            .map(log => log.milkType)
        ));
        setCustomFeedingMethodSuggestions(getBackupInputSuggestions(
          backupData,
          'customFeedingMethodSuggestions',
          (Array.isArray(backupData.logs) ? backupData.logs : [])
            .filter(log => log.type === 'feeding' && log.feedingMethod && !['瓶餵', '親餵'].includes(log.feedingMethod))
            .map(log => log.feedingMethod)
        ));
        setCustomTemperatureMethodSuggestions(getBackupInputSuggestions(
          backupData,
          'customTemperatureMethodSuggestions',
          (Array.isArray(backupData.logs) ? backupData.logs : [])
            .filter(log => log.type === 'temperature' && log.temperatureMethod === 'custom')
            .map(log => log.temperatureMethodCustom)
        ));
        setVaccinationLocationSuggestions(getBackupInputSuggestions(
          backupData,
          'vaccinationLocationSuggestions',
          restoredVaccinationLogs.map(record => record.location)
        ));
        setCustomDoseUnitSuggestions(getBackupInputSuggestions(
          backupData,
          'customDoseUnitSuggestions',
          restoredVaccinationLogs
            .map(record => parseVaccinationDose(record.dose))
            .filter(record => record.doseUnit === 'custom')
            .map(record => record.customDoseUnit)
        ));

        const restoredDoctorNotes = Array.isArray(backupData.doctorNotes)
          ? backupData.doctorNotes
          : Array.isArray(backupData.doctorQuestions)
            ? backupData.doctorQuestions
            : [];
        setDoctorNotes(restoredDoctorNotes);
        setDoctorNoteCategory(normalizeDoctorNoteCategorySelection(backupData.doctorNoteCategory));
        const restoredDoctorVisitSummary = typeof backupData.doctorVisitSummary === 'string' ? backupData.doctorVisitSummary : '';
        setDoctorVisitSummary(restoredDoctorVisitSummary);
        setDoctorVisitSummaryDraft(restoredDoctorVisitSummary);
        setIsEditingDoctorVisitSummary(false);

        const restoredMilestones = Array.isArray(backupData.milestones)
          ? backupData.milestones
          : defaultMilestones;
        setMilestones(restoredMilestones);

        const importedNotebookNotes = Array.isArray(backupData.notes)
          ? backupData.notes
          : Array.isArray(backupData.notebook)
            ? backupData.notebook
            : Array.isArray(backupData.notebookNotes)
              ? backupData.notebookNotes
              : [];

        setNotes(importedNotebookNotes);
        setNoteTitleSuggestions(getBackupInputSuggestions(
          backupData,
          'notebookTitleSuggestions',
          importedNotebookNotes
            .filter(note => typeof note?.title === 'string')
            .map(note => note.title)
        ));
        const restoredNoteCategories = Array.isArray(backupData.noteCategories)
          ? backupData.noteCategories.filter(category => typeof category === 'string' && category.trim() && category !== '全部' && category !== '未分類')
          : [...new Set([
              ...defaultNoteCategories,
              ...importedNotebookNotes.map(note => note.category || note.tag).filter(category => typeof category === 'string' && category.trim() && category !== '全部' && category !== '未分類')
            ])];
        setNoteCategories(restoredNoteCategories);
        setNoteCategorySuggestions(getBackupInputSuggestions(
          backupData,
          'noteCategorySuggestions',
          restoredNoteCategories.filter(category => !defaultNoteCategories.includes(category))
        ));
        const restoredNotebookFormDraft = isValidNotebookFormDraft(backupData.notebookFormDraft)
          ? backupData.notebookFormDraft
          : null;
        setEditingNoteId(null);
        setNoteCategory(restoredNotebookFormDraft
          ? restoredNotebookFormDraft.isCustomNoteCategory
            ? restoredNotebookFormDraft.category
            : normalizeNoteCategorySelection(restoredNotebookFormDraft.category, restoredNoteCategories)
          : normalizeNoteCategorySelection(backupData.noteCategory, restoredNoteCategories));
        setIsCustomNoteCategory(restoredNotebookFormDraft?.isCustomNoteCategory || false);
        setNoteTitle(restoredNotebookFormDraft?.title || '');
        setNoteContent(restoredNotebookFormDraft?.content || '');
        setIsNotebookFormDraftDirty(Boolean(restoredNotebookFormDraft));

        const restoredSections = [];
        if (backupData.notes || backupData.notebook || backupData.notebookNotes) restoredSections.push('筆記本');
        if (backupData.babyInfo) restoredSections.push('今日快照');
        if (backupData.growthHistory) restoredSections.push('歷史測量列表');
        if (backupData.logs) restoredSections.push('照護日誌');
        if (backupData.careReminders) restoredSections.push('照護提醒');
        if (backupData.careCalendarEvents) restoredSections.push('照護行事曆');
        if (backupData.vaccinationLogs) restoredSections.push('疫苗接種紀錄');
        if (backupData.solidFoodLogs) restoredSections.push('副食品試吃紀錄');
        if (backupData.doctorNotes || backupData.doctorQuestions || Object.prototype.hasOwnProperty.call(backupData, 'doctorVisitSummary')) restoredSections.push('門診提問與看診備忘');

        setShowBackupModal(false);
        setPastedJson('');
        showToast('✅ 備份檔案已還原成功！');
        if (dueReminderIds.length > 0) {
          setTimeout(() => {
            dueReminderIds.forEach(id => notifiedReminderIdsRef.current.delete(id));
            setReminderNow(Date.now());
          }, 3000);
        }
        }, 600);
        }, restoreMessage, {
          title: '備份與還原',
          cancelLabel: '取消',
          confirmLabel: '確定',
          preserveLineBreaks: true,
          onCancel: () => {
            setPastedJson('');
            showToast('⚠️ 已取消還原，未覆蓋目前資料。');
          }
        });
      };

      const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const parsed = JSON.parse(event.target.result);
            handleImportBackupObj(parsed);
          } catch (err) {
            showToast('❌ 備份檔案內容不完整，請確認後再試一次。');
          }
        };
        reader.onerror = () => {
          console.error('Failed to read backup file:', reader.error);
          showToast('❌ 無法讀取備份檔案，請確認檔案可正常開啟後再試一次。');
        };
        reader.readAsText(file);
      };

      const handlePasteImport = () => {
        if (!pastedJson.trim()) {
          showToast('⚠️ 請先貼上備份文字內容');
          return;
        }
        try {
          const parsed = JSON.parse(pastedJson);
          handleImportBackupObj(parsed);
        } catch (err) {
          showToast('❌ 備份資料格式不正確，還原失敗');
        }
      };

      const stopNoteVoiceInput = (abort = false) => {
        const recognition = noteVoiceRecognitionRef.current;
        if (!recognition) return;
        noteVoiceShouldStopRef.current = true;
        if (noteVoiceRestartTimeoutRef.current) {
          window.clearTimeout(noteVoiceRestartTimeoutRef.current);
          noteVoiceRestartTimeoutRef.current = null;
        }
        if (abort) {
          noteVoiceRecognitionRef.current = null;
          noteVoiceFieldRef.current = null;
          setNoteVoiceField(null);
          recognition.abort();
        } else {
          recognition.stop();
        }
      };

      const setNoteVoiceTarget = (field) => {
        if (noteVoiceRecognitionRef.current) return;
        noteVoiceTargetFieldRef.current = field;
        setNoteVoiceTargetField(field);
      };

      const releaseNoteMicTestStream = () => {
        const stream = noteMicTestStreamRef.current;
        noteMicTestStreamRef.current = null;
        if (stream) stream.getTracks().forEach(track => track.stop());
      };

      const clearNoteMicTestAudio = () => {
        const audioUrl = noteMicTestAudioUrlRef.current;
        noteMicTestAudioUrlRef.current = '';
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setNoteMicTestAudioUrl('');
      };

      const cancelNoteMicTest = () => {
        noteMicTestRequestIdRef.current += 1;
        if (noteMicTestTimeoutRef.current) {
          window.clearTimeout(noteMicTestTimeoutRef.current);
          noteMicTestTimeoutRef.current = null;
        }
        const recorder = noteMicTestRecorderRef.current;
        noteMicTestRecorderRef.current = null;
        if (recorder && recorder.state !== 'inactive') {
          recorder.ondataavailable = null;
          recorder.onerror = null;
          recorder.onstop = null;
          try {
            recorder.stop();
          } catch (error) {
            console.error('Unable to stop notebook microphone test recording:', error);
          }
        }
        releaseNoteMicTestStream();
        noteMicTestChunksRef.current = [];
        clearNoteMicTestAudio();
        setNoteMicTestStatus('idle');
        setNoteMicTestError('');
      };

      const handleToggleNoteMicTest = async () => {
        const activeRecorder = noteMicTestRecorderRef.current;
        if (activeRecorder && activeRecorder.state === 'recording') {
          if (noteMicTestTimeoutRef.current) {
            window.clearTimeout(noteMicTestTimeoutRef.current);
            noteMicTestTimeoutRef.current = null;
          }
          setNoteMicTestStatus('processing');
          activeRecorder.stop();
          return;
        }
        if (noteMicTestStatus === 'requesting' || noteMicTestStatus === 'processing') return;
        if (noteVoiceRecognitionRef.current) {
          setNoteMicTestError('請先停止語音輸入，再測試麥克風。');
          return;
        }
        if (!navigator.mediaDevices?.getUserMedia || typeof window.MediaRecorder !== 'function') {
          setNoteMicTestError('目前瀏覽器不支援麥克風測試，請確認使用安全連線，或改用裝置的麥克風測試功能。');
          return;
        }

        setNoteMicTestError('');
        clearNoteMicTestAudio();
        setNoteMicTestStatus('requesting');
        const requestId = noteMicTestRequestIdRef.current + 1;
        noteMicTestRequestIdRef.current = requestId;

        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          if (requestId !== noteMicTestRequestIdRef.current) {
            stream.getTracks().forEach(track => track.stop());
            return;
          }
          noteMicTestStreamRef.current = stream;
          const recorder = new window.MediaRecorder(stream);
          noteMicTestRecorderRef.current = recorder;
          noteMicTestChunksRef.current = [];
          recorder.ondataavailable = (event) => {
            if (event.data && event.data.size > 0) noteMicTestChunksRef.current.push(event.data);
          };
          recorder.onerror = (event) => {
            if (requestId !== noteMicTestRequestIdRef.current) return;
            console.error('Notebook microphone test recording failed:', event.error);
            noteMicTestRequestIdRef.current += 1;
            noteMicTestRecorderRef.current = null;
            if (noteMicTestTimeoutRef.current) {
              window.clearTimeout(noteMicTestTimeoutRef.current);
              noteMicTestTimeoutRef.current = null;
            }
            releaseNoteMicTestStream();
            noteMicTestChunksRef.current = [];
            setNoteMicTestStatus('idle');
            setNoteMicTestError('錄音時發生問題，請確認麥克風權限後再試。');
          };
          recorder.onstop = () => {
            if (requestId !== noteMicTestRequestIdRef.current) return;
            noteMicTestRecorderRef.current = null;
            if (noteMicTestTimeoutRef.current) {
              window.clearTimeout(noteMicTestTimeoutRef.current);
              noteMicTestTimeoutRef.current = null;
            }
            releaseNoteMicTestStream();
            const chunks = noteMicTestChunksRef.current;
            noteMicTestChunksRef.current = [];
            const audioBlob = new Blob(chunks, {
              type: recorder.mimeType || chunks[0]?.type || 'audio/webm'
            });
            if (audioBlob.size === 0) {
              setNoteMicTestStatus('idle');
              setNoteMicTestError('沒有收到錄音內容，請確認麥克風可用後再試。');
              return;
            }
            const audioUrl = URL.createObjectURL(audioBlob);
            noteMicTestAudioUrlRef.current = audioUrl;
            setNoteMicTestAudioUrl(audioUrl);
            setNoteMicTestStatus('ready');
          };
          recorder.start();
          setNoteMicTestStatus('recording');
          noteMicTestTimeoutRef.current = window.setTimeout(() => {
            if (requestId !== noteMicTestRequestIdRef.current || recorder.state !== 'recording') return;
            setNoteMicTestStatus('processing');
            recorder.stop();
          }, 5000);
        } catch (error) {
          if (requestId !== noteMicTestRequestIdRef.current) return;
          releaseNoteMicTestStream();
          noteMicTestRecorderRef.current = null;
          setNoteMicTestStatus('idle');
          if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
            setNoteMicTestError('麥克風未獲允許，請在瀏覽器設定中允許麥克風後再試。');
          } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
            setNoteMicTestError('找不到可用的麥克風，請確認裝置已連接麥克風。');
          } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
            setNoteMicTestError('麥克風目前無法使用，請確認沒有被其他應用程式占用後再試。');
          } else {
            console.error('Unable to start notebook microphone test:', error);
            setNoteMicTestError('無法啟動麥克風測試，請稍後再試。');
          }
        }
      };

      const handleToggleNoteVoiceInput = () => {
        const currentRecognition = noteVoiceRecognitionRef.current;
        if (currentRecognition) {
          stopNoteVoiceInput();
          return;
        }

        const field = noteVoiceTargetFieldRef.current;
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
          showToast('⚠️ 目前瀏覽器不支援語音輸入，請使用鍵盤或裝置內建的語音輸入。');
          return;
        }

        const input = field === 'title'
          ? noteTitleInputRef.current
          : field === 'content'
            ? noteContentInputRef.current
            : field === 'search'
              ? noteSearchInputRef.current
            : field === 'newCategory'
              ? newNoteCategoryInputRef.current
            : isCustomNoteCategory
              ? noteCategoryInputRef.current
              : null;

        let recognition;
        try {
          recognition = new SpeechRecognition();
        } catch (error) {
          console.error('Unable to create notebook speech recognition:', error);
          showToast('❌ 無法啟動語音輸入，請確認瀏覽器支援及麥克風權限。');
          return;
        }
        noteVoiceShouldStopRef.current = false;
        const selectionStart = field === 'category' && !isCustomNoteCategory
          ? 0
          : input?.selectionStart ?? (field === 'category' ? noteCategory.length : field === 'newCategory' ? newNoteCategory.length : field === 'search' ? noteSearchQuery.length : input.value.length);
        const selectionEnd = field === 'category' && !isCustomNoteCategory
          ? noteCategory.length
          : input?.selectionEnd ?? selectionStart;
        const maxLength = field === 'title' ? 30 : field === 'content' ? NOTE_CONTENT_MAX_LENGTH : field === 'category' ? NOTE_CATEGORY_MAX_LENGTH : Infinity;
        const voiceFieldLabel = field === 'title' ? '標題' : field === 'category' ? '分類' : '筆記內容';
        noteVoiceRecognitionRef.current = recognition;
        noteVoiceFieldRef.current = field;
        noteVoiceSelectionRef.current = { field, start: selectionStart, end: selectionEnd };
        setNoteVoiceField(field);
        if (field === 'category') setIsCustomNoteCategory(true);

        recognition.lang = 'zh-TW';
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.onresult = (event) => {
          if (noteVoiceRecognitionRef.current !== recognition) return;
          const transcript = Array.from(event.results)
            .slice(event.resultIndex)
            .map(result => result[0].transcript)
            .join('')
            .trim();
          if (!transcript) return;

          const currentInput = field === 'category'
            ? noteCategoryInputRef.current
            : field === 'newCategory'
              ? newNoteCategoryInputRef.current
              : input;
          const value = currentInput
            ? currentInput.value
            : field === 'newCategory'
              ? newNoteCategory
              : noteCategory;
          const selection = noteVoiceSelectionRef.current;
          const start = Math.min(selection && selection.field === field ? selection.start : value.length, value.length);
          const end = Math.min(selection && selection.field === field ? selection.end : start, value.length);
          const availableLength = Math.max(0, maxLength - (value.length - (end - start)));
          const insertedText = transcript.slice(0, availableLength);
          if (!insertedText) {
            showToast(`⚠️ ${voiceFieldLabel}已達字數上限，無法加入語音辨識結果。`);
            return;
          }

          const updatedValue = `${value.slice(0, start)}${insertedText}${value.slice(end)}`;
          if (field === 'title') {
            setNoteTitle(updatedValue);
          } else if (field === 'content') {
            setNoteContent(updatedValue);
          } else if (field === 'search') setNoteSearchQuery(updatedValue);
          else if (field === 'newCategory') setNewNoteCategory(updatedValue);
          else {
            setIsCustomNoteCategory(true);
            setNoteCategory(updatedValue);
          }
          const caretPosition = start + insertedText.length;
          noteVoiceSelectionRef.current = { field, start: caretPosition, end: caretPosition };
          if (currentInput) {
            window.requestAnimationFrame(() => currentInput.setSelectionRange(caretPosition, caretPosition));
          }
          if (insertedText.length < transcript.length) {
            showToast(`⚠️ 語音內容已加入至${voiceFieldLabel}字數上限。`);
          }
        };
        recognition.onerror = (event) => {
          if (noteVoiceRecognitionRef.current !== recognition || event.error === 'aborted') return;
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            noteVoiceShouldStopRef.current = true;
            showToast('⚠️ 麥克風未獲允許，請在瀏覽器設定中允許麥克風後再試。');
          } else if (event.error === 'no-speech') {
            showToast('⚠️ 沒有辨識到語音，請再試一次。');
          } else if (event.error === 'network' || event.error === 'audio-capture') {
            noteVoiceShouldStopRef.current = true;
            showToast('❌ 語音辨識暫時無法使用，請確認網路或麥克風後再試。');
          } else {
            noteVoiceShouldStopRef.current = true;
            console.error('Notebook speech recognition failed:', event.error);
            showToast('❌ 語音辨識發生問題，請稍後再試或改用鍵盤輸入。');
          }
        };
        recognition.onnomatch = () => {
          if (noteVoiceRecognitionRef.current === recognition) {
            showToast('⚠️ 沒有辨識到語音，請再試一次。');
          }
        };
        recognition.onend = () => {
          if (noteVoiceRecognitionRef.current !== recognition) return;
          if (!noteVoiceShouldStopRef.current) {
            if (noteVoiceRestartTimeoutRef.current) window.clearTimeout(noteVoiceRestartTimeoutRef.current);
            noteVoiceRestartTimeoutRef.current = window.setTimeout(() => {
              noteVoiceRestartTimeoutRef.current = null;
              if (noteVoiceRecognitionRef.current !== recognition || noteVoiceShouldStopRef.current) return;
              try {
                recognition.start();
              } catch (error) {
                console.error('Unable to restart notebook speech recognition:', error);
                noteVoiceRecognitionRef.current = null;
                noteVoiceFieldRef.current = null;
                setNoteVoiceField(null);
                showToast('⚠️ 語音辨識已停止，請再次按「語音輸入」繼續。');
              }
            }, 150);
            return;
          }
          noteVoiceRecognitionRef.current = null;
          noteVoiceFieldRef.current = null;
          setNoteVoiceField(null);
        };

        try {
          recognition.start();
        } catch (error) {
          noteVoiceRecognitionRef.current = null;
          noteVoiceFieldRef.current = null;
          setNoteVoiceField(null);
          console.error('Unable to start notebook speech recognition:', error);
          showToast('❌ 無法啟動語音輸入，請確認瀏覽器的麥克風權限後再試。');
        }
      };

      React.useEffect(() => () => {
        const recognition = noteVoiceRecognitionRef.current;
        noteVoiceRecognitionRef.current = null;
        noteVoiceShouldStopRef.current = true;
        if (noteVoiceRestartTimeoutRef.current) {
          window.clearTimeout(noteVoiceRestartTimeoutRef.current);
          noteVoiceRestartTimeoutRef.current = null;
        }
        if (recognition) recognition.abort();
        noteMicTestRequestIdRef.current += 1;
        if (noteMicTestTimeoutRef.current) window.clearTimeout(noteMicTestTimeoutRef.current);
        const recorder = noteMicTestRecorderRef.current;
        noteMicTestRecorderRef.current = null;
        if (recorder && recorder.state !== 'inactive') {
          recorder.ondataavailable = null;
          recorder.onerror = null;
          recorder.onstop = null;
          try {
            recorder.stop();
          } catch (error) {
            console.error('Unable to stop notebook microphone test recording:', error);
          }
        }
        const stream = noteMicTestStreamRef.current;
        noteMicTestStreamRef.current = null;
        if (stream) stream.getTracks().forEach(track => track.stop());
        if (noteMicTestAudioUrlRef.current) URL.revokeObjectURL(noteMicTestAudioUrlRef.current);
      }, []);

      const noteVoiceButton = (
        <button
          type="button"
          onClick={handleToggleNoteVoiceInput}
          disabled={noteMicTestStatus === 'requesting' || noteMicTestStatus === 'recording' || noteMicTestStatus === 'processing'}
          aria-label={noteVoiceField ? `停止${noteVoiceField === 'title' ? '標題' : noteVoiceField === 'category' ? '標籤分類' : noteVoiceField === 'newCategory' ? '新增分類名稱' : noteVoiceField === 'search' ? '搜尋欄' : '筆記內容'}語音輸入` : '開始語音輸入至目前選取欄位'}
          aria-pressed={noteVoiceField !== null}
          title={noteMicTestStatus === 'recording' ? '請先停止麥克風測試' : noteVoiceField ? '停止聽寫' : '將語音輸入至目前選取欄位'}
          className={`shrink-0 flex items-center gap-1 px-2 py-2 text-xs font-bold rounded-xl border transition-colors disabled:opacity-50 ${
            noteVoiceField !== null
              ? 'bg-red-100 border-red-300 text-red-700'
              : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Icon name={noteVoiceField !== null ? 'x' : 'mic'} className="w-4 h-4" />
          {noteVoiceField !== null ? '停止' : '語音輸入'}
        </button>
      );

      const noteMicTestButton = (
        <button
          type="button"
          onClick={handleToggleNoteMicTest}
          disabled={noteMicTestStatus === 'requesting' || noteMicTestStatus === 'processing'}
          aria-label={noteMicTestStatus === 'recording' ? '停止麥克風測試錄音' : '測試麥克風'}
          aria-pressed={noteMicTestStatus === 'recording'}
          title={noteMicTestStatus === 'recording' ? '停止錄音並播放測試' : '錄一小段聲音，播放確認麥克風收音'}
          className={`shrink-0 flex items-center gap-1 px-2 py-2 text-xs font-bold rounded-xl border transition-colors disabled:opacity-50 ${
            noteMicTestStatus === 'recording'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Icon name="waveform" className="w-4 h-4" />
          {noteMicTestStatus === 'requesting' ? '等待權限…' : noteMicTestStatus === 'recording' ? '停止測試' : noteMicTestStatus === 'processing' ? '處理中…' : '測試麥克風'}
        </button>
      );

      const noteVoiceControls = (
        <div className="flex flex-col items-stretch gap-2">
          {noteVoiceButton}
          {noteMicTestButton}
        </div>
      );

      const handleSaveNote = (e) => {
        stopNoteVoiceInput(true);
        e.preventDefault();

        if (!noteTitle.trim() && !noteContent.trim()) {
          showToast('⚠️ 請輸入標題或筆記內容！');
          return;
        }

        const category = noteCategory.trim();
        if (!category || category === '全部') {
          showToast('⚠️ 請輸入有效的標籤分類！');
          return;
        }

        if (editingNoteId !== null) {
          setNotes(notes.map(n => {
            if (n.id === editingNoteId) {
              return {
                ...n,
                category,
                title: noteTitle.slice(0, 30).trim(),
                content: noteContent.slice(0, NOTE_CONTENT_MAX_LENGTH).trim(),
              };
            }
            return n;
          }));
          setEditingNoteId(null);
          restoreNotebookFormDraft();
          showToast('✏️ 已成功更新筆記！');
        } else {
          if (!ensureStorageCapacityForNewData()) return;
          if (notes.length >= NOTE_MAX_COUNT) {
            showToast(`⚠️ 筆記總數已達 ${NOTE_MAX_COUNT} 則上限，請先刪除舊筆記！`);
            return;
          }

          const now = new Date();
          const dateStr = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

          const newNote = {
            id: Date.now(),
            category,
            title: noteTitle.slice(0, 30).trim(),
            content: noteContent.slice(0, NOTE_CONTENT_MAX_LENGTH).trim(),
            createdAt: dateStr
          };

          setNotes([newNote, ...notes]);
          clearNotebookFormDraft();
          showToast('📝 已新增筆記！');
        }
        rememberInputSuggestion(noteTitle, noteTitleSuggestions, setNoteTitleSuggestions, NOTE_TITLE_SUGGESTIONS_STORAGE_KEY);
        if (isCustomNoteCategory) {
          rememberInputSuggestion(category, noteCategorySuggestions, setNoteCategorySuggestions, NOTE_CATEGORY_SUGGESTIONS_STORAGE_KEY);
        }
        if (category !== '未分類' && !noteCategories.includes(category)) setNoteCategories([...noteCategories, category]);
      };

      const getNoteDisplayTitle = note => (
        note.title?.trim()
        || note.content?.split(/\r?\n/).map(line => line.trim()).find(Boolean)?.slice(0, 30)
        || '未命名筆記'
      );
      const editingNote = editingNoteId === null
        ? null
        : notes.find(note => note.id === editingNoteId);
      const noteTitleInputValue = editingNote && !noteTitle.trim()
        ? getNoteDisplayTitle(editingNote)
        : noteTitle;

      const notebookNoteTemplates = [
        {
          title: '回診想問的問題',
          content: '想詢問的問題：\n\n目前觀察到的情況：\n\n補充資訊：'
        },
        {
          title: '醫師交代與待追蹤事項',
          content: '醫師交代：\n\n待追蹤事項：\n\n預計追蹤時間：'
        },
        {
          title: '日常觀察',
          content: '日期／時間：\n\n觀察內容：\n\n後續想記錄：'
        },
        {
          title: '成長里程碑',
          content: '日期：\n矯正月齡／實際月齡：\n新發現的能力或變化：\n補充觀察：'
        }
      ];

      const handleApplyNotebookNoteTemplate = template => {
        const applyTemplate = () => {
          setNoteTitle(template.title);
          setNoteContent(template.content);
          setIsNotebookFormDraftDirty(true);
          noteContentInputRef.current?.focus();
        };
        setShowNotebookTemplates(false);
        setSelectedNotebookTemplateTitle(null);
        if (noteTitle.trim() || noteContent.trim()) {
          requestUnsavedChangeConfirmation(
            applyTemplate,
            '套用範本會取代目前的標題與內容；目前草稿不會保留。要繼續嗎？',
            {
              title: '要套用筆記範本嗎？',
              cancelLabel: '保留草稿',
              confirmLabel: '套用範本'
            }
          );
          return;
        }
        applyTemplate();
      };

      const clearNotebookFormDraft = () => {
        setIsNotebookFormDraftDirty(false);
        setIsCustomNoteCategory(false);
        setNoteTitle('');
        setNoteContent('');
        try {
          localStorage.removeItem(NOTEBOOK_FORM_DRAFT_STORAGE_KEY);
        } catch (error) {
          console.error('Failed to clear notebook form draft:', error);
          showToast('⚠️ 無法清除筆記草稿，請稍後再試。');
        }
      };

      const handleClearNotebookFormDraft = () => {
        clearNotebookFormDraft();
        if (isCustomNoteCategory && !noteCategories.includes(noteCategory)) {
          setNoteCategory(defaultNoteCategory);
        }
      };

      const restoreNotebookFormDraft = () => {
        const draft = readNotebookFormDraft();
        if (!draft) {
          setIsNotebookFormDraftDirty(false);
          setIsCustomNoteCategory(false);
          setNoteTitle('');
          setNoteContent('');
          return;
        }
        setNoteCategory(draft.category);
        setIsCustomNoteCategory(draft.isCustomNoteCategory);
        setNoteTitle(draft.title);
        setNoteContent(draft.content);
        setIsNotebookFormDraftDirty(true);
      };

      const handleStartEditNote = (note) => {
        stopNoteVoiceInput(true);
        setIsNotebookFormDraftDirty(false);
        setEditingNoteId(note.id);
        setNoteCategory(note.category || note.tag || '未分類');
        setIsCustomNoteCategory(false);
        setNoteTitle(note.title || '');
        setNoteContent(note.content || '');
      };

      const handleCancelEditNote = (confirmDiscard = true) => {
        const originalNote = notes.find(note => note.id === editingNoteId);
        const hasUnsavedChanges = originalNote && (
          noteCategory !== (originalNote.category || originalNote.tag || '未分類')
          || noteTitle !== (originalNote.title || '')
          || noteContent !== (originalNote.content || '')
        );
        if (confirmDiscard && hasUnsavedChanges) {
          requestNoteConfirmation('放棄後會清除這次尚未儲存的筆記修改，已儲存的筆記不受影響。確定要放棄嗎？', () => {
            handleCancelEditNote(false);
          });
          return false;
        }
        stopNoteVoiceInput(true);
        setEditingNoteId(null);
        restoreNotebookFormDraft();
        return true;
      };

      const requestNoteConfirmation = (message, onConfirm) => {
        setNoteConfirmation({ message, onConfirm });
      };

      const handleConfirmNoteAction = () => {
        const onConfirm = noteConfirmation?.onConfirm;
        setNoteConfirmation(null);
        if (onConfirm) onConfirm();
      };

      const handleCloseNotesModal = () => {
        const originalNote = notes.find(note => note.id === editingNoteId);
        const hasUnsavedChanges = editingNoteId !== null
          && (!originalNote
            || noteCategory !== (originalNote.category || originalNote.tag || '未分類')
            || noteTitle !== (originalNote.title || '')
            || noteContent !== (originalNote.content || ''));

        if (hasUnsavedChanges) {
          stopNoteVoiceInput(true);
          setShowNoteDiscardDialog(true);
          return;
        }

        if (editingNoteId !== null) handleCancelEditNote(false);
        cancelNoteMicTest();
        setShowNotebookTemplates(false);
        setShowNotesModal(false);
      };

      const handleDiscardNoteAndClose = () => {
        setShowNoteDiscardDialog(false);
        handleCancelEditNote(false);
        cancelNoteMicTest();
        setShowNotebookTemplates(false);
        setShowNotesModal(false);
      };

      const handleAddNoteCategory = () => {
        const category = newNoteCategory.trim();
        if (!category || category === '全部' || category === '未分類') {
          showToast('⚠️ 請輸入有效的分類名稱！');
          return;
        }
        if (noteCategories.includes(category)) {
          showToast('⚠️ 此分類已存在！');
          return;
        }
        setNoteCategories([...noteCategories, category]);
        rememberInputSuggestion(category, noteCategorySuggestions, setNoteCategorySuggestions, NOTE_CATEGORY_SUGGESTIONS_STORAGE_KEY);
        setNewNoteCategory('');
        showToast('✅ 已新增分類！');
      };

      const handleRenameNoteCategory = (oldCategory) => {
        const category = editedNoteCategory.trim();
        if (!category || category === '全部' || category === '未分類') {
          showToast('⚠️ 請輸入有效的分類名稱！');
          return;
        }
        if (category !== oldCategory && noteCategories.includes(category)) {
          showToast('⚠️ 此分類已存在！');
          return;
        }
        setNoteCategories(noteCategories.map(item => item === oldCategory ? category : item));
        rememberInputSuggestion(category, noteCategorySuggestions, setNoteCategorySuggestions, NOTE_CATEGORY_SUGGESTIONS_STORAGE_KEY);
        setNotes(notes.map(note => (note.category || note.tag || '未分類') === oldCategory ? { ...note, category } : note));
        if (noteCategory === oldCategory) setNoteCategory(category);
        if (filterNoteCategory === oldCategory) setFilterNoteCategory(category);
        setEditingNoteCategory(null);
        setEditedNoteCategory('');
        showToast('✏️ 已更新分類名稱！');
      };

      const handleDeleteNoteCategory = (category) => {
        const matchingNotes = notes.filter(note => (note.category || note.tag || '未分類') === category);
        const confirmMessage = matchingNotes.length > 0
          ? `刪除「${category}」分類？該分類的 ${matchingNotes.length} 則筆記會保留並改歸「未分類」。`
          : `確定刪除「${category}」分類嗎？`;
        requestNoteConfirmation(confirmMessage, () => {
          setNoteCategories(noteCategories.filter(item => item !== category));
          if (matchingNotes.length > 0) {
            setNotes(notes.map(note => (note.category || note.tag || '未分類') === category ? { ...note, category: '未分類' } : note));
          }
          if (noteCategory === category) {
            setNoteCategory('未分類');
            setIsCustomNoteCategory(false);
          }
          if (filterNoteCategory === category) setFilterNoteCategory('未分類');
          if (editingNoteCategory === category) {
            setEditingNoteCategory(null);
            setEditedNoteCategory('');
          }
          showToast('🗑️ 已刪除分類，相關筆記已改歸未分類。');
        });
      };

      const handleRestoreDefaultNoteCategories = () => {
        const hasCustomNotes = notes.some(note => !defaultNoteCategories.includes(note.category || note.tag || '未分類'));
        const hasCustomCategories = noteCategories.some(category => !defaultNoteCategories.includes(category));
        if (!hasCustomNotes && !hasCustomCategories && defaultNoteCategories.every(category => noteCategories.includes(category))) {
          showToast('ℹ️ 目前已是預設分類。');
          return;
        }
        const confirmMessage = hasCustomNotes
          ? '還原預設分類並刪除所有自訂分類？使用自訂分類的筆記會保留，並改歸「未分類」。'
          : '還原為預設分類並刪除所有自訂分類？';
        requestNoteConfirmation(confirmMessage, () => {
          setNoteCategories(defaultNoteCategories);
          if (hasCustomNotes) {
            setNotes(notes.map(note => (
              defaultNoteCategories.includes(note.category || note.tag || '未分類')
                ? note
                : { ...note, category: '未分類' }
            )));
          }
          if (!defaultNoteCategories.includes(noteCategory)) {
            setNoteCategory('未分類');
            setIsCustomNoteCategory(false);
          }
          if (filterNoteCategory !== '全部' && !defaultNoteCategories.includes(filterNoteCategory)) {
            setFilterNoteCategory('未分類');
          }
          setEditingNoteCategory(null);
          setEditedNoteCategory('');
          showToast('✅ 已還原預設分類，自訂分類已清除。');
        });
      };

      const handleDeleteNote = (id) => {
        const note = notes.find(n => n.id === id);
        if (!note) return;
        const noteTitle = note.title?.trim() || '這則筆記';
        requestNoteConfirmation(`刪除這則筆記？\n確定要刪除「${noteTitle}」嗎？刪除後將無法復原。`, () => {
          if (editingNoteId === id) {
            handleCancelEditNote(false);
          }
          setNotes(notes.filter(n => n.id !== id));
          showToast('🗑️ 已刪除筆記');
        });
      };

      const handleOpenEditModal = () => {
        const latestMeasurements = getLatestGrowthMeasurements();
        let updatedBabyInfo = { ...babyInfo };
        if (latestMeasurements.weight && updatedBabyInfo.currentWeight !== latestMeasurements.weight.weight) {
          updatedBabyInfo = { ...updatedBabyInfo, currentWeight: latestMeasurements.weight.weight };
        }
        if (latestMeasurements.height && updatedBabyInfo.currentHeight !== latestMeasurements.height.height) {
          updatedBabyInfo = { ...updatedBabyInfo, currentHeight: latestMeasurements.height.height };
        }
        if (latestMeasurements.head && updatedBabyInfo.currentHead !== latestMeasurements.head.head) {
          updatedBabyInfo = { ...updatedBabyInfo, currentHead: latestMeasurements.head.head };
        }
        if (updatedBabyInfo !== babyInfo) setBabyInfo(updatedBabyInfo);
        setEditFormData(updatedBabyInfo);
        setShowEditProfileModal(true);
      };

      const handleCompleteWelcome = () => {
        try {
          localStorage.setItem(WELCOME_STATE_STORAGE_KEY, 'completed');
        } catch (error) {
          console.error('Failed to save completed welcome window state:', error);
          showToast('⚠️ 無法儲存歡迎視窗狀態，重新開啟後可能再次顯示。');
        }
        setShowWelcomeModal(false);
      };

      const handleProfileTransferError = error => {
        console.error('寶寶資料轉移失敗：', error);
        setProfileTransferError(error && error.message
          ? `轉移失敗：${error.message}`
          : '轉移失敗，請稍後再試。');
      };

      const handleGenerateProfileTransferQr = async () => {
        setProfileTransferError('');
        try {
          await Promise.all([
            loadLocalScript('./js/qrcode-generator.js', () => typeof window.qrcode === 'function'),
            loadLocalScript('./js/profile-transfer.js', () => window.BabyProfileTransfer)
          ]);
          if (!window.BabyProfileTransfer || !window.qrcode) {
            throw new Error('離線 QR 工具尚未載入，請重新整理頁面後再試。');
          }
          const passcode = window.BabyProfileTransfer.generatePasscode();
          const payload = await window.BabyProfileTransfer.createPayload(editFormData, passcode);
          const qr = window.qrcode(0, 'M');
          qr.addData(payload, 'Byte');
          qr.make();
          setProfileTransferCode(passcode);
          setProfileTransferShowCode(false);
          setProfileTransferQr(qr.createDataURL(5, 4));
          const expiresAt = Date.now() + 10 * 60 * 1000;
          setProfileTransferExpiresAt(expiresAt);
          setProfileTransferNow(Date.now());
          setProfileTransferMode('export');
        } catch (error) {
          handleProfileTransferError(error);
        }
      };

      const handleDownloadProfileTransferQr = () => {
        if (!profileTransferQr) return;
        const downloadLink = document.createElement('a');
        downloadLink.href = profileTransferQr;
        downloadLink.download = '巴掌小太陽_寶寶基本資料轉移_QR_Code.gif';
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        showToast('✅ QR Code 已下載成功！');
      };

      const handleProfileTransferQrImage = event => {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        setProfileTransferError('');
        const image = new Image();
        const imageUrl = URL.createObjectURL(file);
        image.onload = async () => {
          try {
            await loadLocalScript('./js/jsQR.js', () => typeof window.jsQR === 'function');
            const canvas = document.createElement('canvas');
            const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
            canvas.width = Math.round(image.naturalWidth * scale);
            canvas.height = Math.round(image.naturalHeight * scale);
            const context = canvas.getContext('2d', { willReadFrequently: true });
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            const result = window.jsQR(imageData.data, imageData.width, imageData.height);
            if (!result) throw new Error('圖片中找不到可辨識的 QR Code。');
            if (result.data.length > 4096) throw new Error('QR Code 資料過長，無法匯入。');
            setProfileTransferPayload(result.data);
            setProfileTransferInput('');
            setProfileTransferMode('code');
          } catch (error) {
            handleProfileTransferError(error);
          } finally {
            URL.revokeObjectURL(imageUrl);
            event.target.value = '';
          }
        };
        image.onerror = () => {
          URL.revokeObjectURL(imageUrl);
          event.target.value = '';
          handleProfileTransferError(new Error('無法讀取所選圖片。'));
        };
        image.src = imageUrl;
      };

      const handleDecryptProfileTransfer = async event => {
        event.preventDefault();
        setProfileTransferError('');
        try {
          await loadLocalScript('./js/profile-transfer.js', () => window.BabyProfileTransfer);
          const profile = await window.BabyProfileTransfer.readPayload(profileTransferPayload, profileTransferInput);
          setProfileTransferPreview(profile);
          setProfileTransferMode('preview');
        } catch (error) {
          handleProfileTransferError(error);
        }
      };

      const handleApplyProfileTransfer = () => {
        if (!profileTransferPreview) return;
        setBabyInfo(profileTransferPreview);
        setEditFormData(profileTransferPreview);
        setProfileTransferMode('');
        setProfileTransferQr('');
        setProfileTransferCode('');
        setProfileTransferShowCode(false);
        setProfileTransferInput('');
        setProfileTransferPayload('');
        setProfileTransferPreview(null);
        setShowEditProfileModal(false);
        showToast('✅ 已匯入寶寶基本資料；其他紀錄未變更。');
      };

      const handleSaveProfile = (e) => {
        e.preventDefault();
        const cleanedForm = {
          ...editFormData,
          birthDate: editFormData.birthDate ? sanitizeDateStr(editFormData.birthDate) : '',
          dueDate: editFormData.dueDate ? sanitizeDateStr(editFormData.dueDate) : ''
        };
        delete cleanedForm.birthDueDateOrderConfirmed;
        const birthDate = cleanedForm.birthDate ? parseDateOnly(cleanedForm.birthDate) : null;
        const dueDate = cleanedForm.dueDate ? parseDateOnly(cleanedForm.dueDate) : null;
        if (birthDate && dueDate && birthDate > dueDate) {
          const shouldContinue = window.confirm(
            `實際出生日（${cleanedForm.birthDate}）晚於預產期（${cleanedForm.dueDate}），請確認日期是否填反。\n\n仍要照目前輸入儲存嗎？`
          );
          if (!shouldContinue) return;
          cleanedForm.birthDueDateOrderConfirmed = true;
        }

        // Update babyInfo immediately with the cleaned form
        setBabyInfo(cleanedForm);
        setShowEditProfileModal(false);

        // Update today's growth record if it exists (explicitly allow empty string to overwrite previous values)
        const todayStr = new Date().toISOString().slice(0, 10);
        const existingTodayIndex = growthHistory.findIndex(g => g.date === todayStr);
        if (existingTodayIndex >= 0) {
          const updated = [...growthHistory];
          updated[existingTodayIndex] = {
            ...updated[existingTodayIndex],
            // Use explicit checks so an empty string from the form overwrites previous values
            weight: typeof cleanedForm.currentWeight !== 'undefined' ? cleanedForm.currentWeight : updated[existingTodayIndex].weight,
            height: typeof cleanedForm.currentHeight !== 'undefined' ? cleanedForm.currentHeight : updated[existingTodayIndex].height,
            head: typeof cleanedForm.currentHead !== 'undefined' ? cleanedForm.currentHead : updated[existingTodayIndex].head,
          };
          setGrowthHistory(updated);
        } else {
          // Only create a new today record if at least one current value is set (non-empty)
          const hasAnyValue = (typeof cleanedForm.currentWeight !== 'undefined' && cleanedForm.currentWeight !== '') ||
                              (typeof cleanedForm.currentHeight !== 'undefined' && cleanedForm.currentHeight !== '') ||
                              (typeof cleanedForm.currentHead !== 'undefined' && cleanedForm.currentHead !== '');
          if (hasAnyValue) {
            setGrowthHistory([
              ...growthHistory,
              {
                id: Date.now(),
                date: todayStr,
                weight: cleanedForm.currentWeight || '',
                height: cleanedForm.currentHeight || '',
                head: cleanedForm.currentHead || ''
              }
            ]);
          }
        }

        showToast('💾 照護檔案設定已儲存！');
      };

      const handleAddGrowthRecord = (newRec) => {
        if (!ensureStorageCapacityForNewData()) return;
        const cleanedRec = {
          ...newRec,
          date: sanitizeDateStr(newRec.date)
        };
        setGrowthHistory([cleanedRec, ...growthHistory]);
        // When a new record is added, update babyInfo fields even if the new value is an empty string
        if (typeof cleanedRec.weight !== 'undefined') setBabyInfo(prev => ({ ...prev, currentWeight: cleanedRec.weight }));
        if (typeof cleanedRec.height !== 'undefined') setBabyInfo(prev => ({ ...prev, currentHeight: cleanedRec.height }));
        if (typeof cleanedRec.head !== 'undefined') setBabyInfo(prev => ({ ...prev, currentHead: cleanedRec.head }));
        showToast('📈 已新增測量數據點！');
      };

      const handleUpdateGrowthRecord = (updatedRec) => {
        const cleanedRec = {
          ...updatedRec,
          date: sanitizeDateStr(updatedRec.date)
        };
        setGrowthHistory(prevHistory => prevHistory.map(item => item.id === cleanedRec.id ? cleanedRec : item));
        showToast('💾 已更新測量紀錄！');
      };

      const handleDeleteGrowthRecord = (id) => {
        setGrowthHistory(growthHistory.filter(item => item.id !== id));
        showToast('🗑️ 已刪除測量點');
      };

      const handleToggleGrowthRecordPlot = (id) => {
        setGrowthHistory(growthHistory.map(item => item.id === id ? { ...item, plotOnChart: item.plotOnChart === false } : item));
        showToast('📊 已更新圖表繪製設定');
      };

      const openMilestoneEditor = (milestone = null) => {
        setEditingMilestoneId(milestone ? milestone.id : null);
        setMilestoneText(milestone ? milestone.text : '');
        setShowMilestoneModal(true);
      };

      const handleSaveMilestone = () => {
        const text = milestoneText.trim();
        if (!text) {
          showToast('⚠️ 請先輸入里程碑內容');
          return;
        }
        if (editingMilestoneId === null) {
          if (!ensureStorageCapacityForNewData()) return;
          setMilestones([...milestones, { id: Date.now(), text, done: false }]);
          showToast('✅ 已新增發展里程碑');
        } else {
          setMilestones(milestones.map(item => item.id === editingMilestoneId ? { ...item, text } : item));
          showToast('✅ 已更新發展里程碑');
        }
        setShowMilestoneModal(false);
        setEditingMilestoneId(null);
        setMilestoneText('');
      };

      const handleDeleteMilestone = (id) => {
        if (!window.confirm('確定要刪除這項發展里程碑嗎？')) return;
        setMilestones(milestones.filter(item => item.id !== id));
        showToast('🗑️ 已刪除發展里程碑');
      };

      const handleRestoreDefaultMilestones = () => {
        const missingDefaults = defaultMilestones.filter(
          defaultItem => !milestones.some(item => item.id === defaultItem.id)
        );
        if (missingDefaults.length === 0) {
          showToast('ℹ️ 預設發展里程碑都已存在');
          return;
        }
        if (!window.confirm(`將補回 ${missingDefaults.length} 項目前缺少的預設發展里程碑，不會覆蓋或刪除現有項目。確定要繼續嗎？`)) return;
        if (!ensureStorageCapacityForNewData()) return;
        setMilestones([...milestones, ...missingDefaults]);
        showToast(`🌱 已載入 ${missingDefaults.length} 項預設發展里程碑`);
      };

      const handleResetData = () => {
        requestDataManagementConfirmation(
          "警告：此操作將清除所有應用程式資料並還原預設設定，且無法復原。建議先使用畫面上方的『備份與還原』功能匯出備份檔案。確定要繼續嗎？",
          () => {
            clearAppStorageData();
            try {
              localStorage.setItem(WELCOME_STATE_STORAGE_KEY, 'pending');
            } catch (error) {
              console.error('Failed to save welcome window state after clearing app data:', error);
            }
            setShowWelcomeModal(true);
            let calculatorHistoryCleared = true;
            try {
              localStorage.removeItem('prematureBabyHelperCalculatorHistory');
            } catch (error) {
              calculatorHistoryCleared = false;
              console.error('Failed to clear calculator history during app reset:', error);
            }

            setBabyInfo({
              name: '',
              gender: 'boy',
              gestationalWeeks: '',
              birthWeight: '',
              birthDate: '',
              dueDate: '',
              currentWeight: '',
              currentHeight: '',
              currentHead: '',
              targetDailyMilk: '',
            });
            setGrowthHistory([]);
            setLogs([]);
            setCareReminders([]);
            setMedicationForm({ medicineName: '', dose: '', doseUnit: 'mg', customDoseUnit: '', route: '口服', customRoute: '' });
            setNutritionForm({ nutritionName: '', dose: '', doseUnit: 'mg', customDoseUnit: '', route: '口服', customRoute: '' });
            setIsReminderFormDraftDirty(false);
            setHasUnsavedReminderFormChanges(false);
            setCareCalendarEvents([]);
            setCareCalendarNameSuggestions([]);
            setNoteTitleSuggestions([]);
            notifiedReminderIdsRef.current.clear();
            repeatedReminderToastTimesRef.current.clear();
            setVaccinationLogs([]);
            setSolidFoodLogs([]);
            setVaccineNameSuggestions([]);
            setFoodNameSuggestions([]);
            setCareReminderTitleSuggestions([]);
            setCustomMilkTypeSuggestions([]);
            setCustomFeedingMethodSuggestions([]);
            setCustomTemperatureMethodSuggestions([]);
            setVaccinationLocationSuggestions([]);
            setCustomDoseUnitSuggestions([]);
            setDoctorNotes([]);
            setDoctorNoteCategory(defaultDoctorNoteCategory);
            setDoctorVisitSummary('');
            setDoctorVisitSummaryDraft('');
            setIsEditingDoctorVisitSummary(false);
            setNotes([]);
            setNoteCategories(defaultNoteCategories);
            setNoteCategorySuggestions([]);
            setNoteCategory(defaultNoteCategory);
            setIsCustomNoteCategory(false);
            setFilterNoteCategory('全部');
            setNoteSearchQuery('');
            setEditingNoteId(null);
            clearNotebookFormDraft();
            setShowNoteCategoryManager(false);
            setNewNoteCategory('');
            setEditingNoteCategory(null);
            setEditedNoteCategory('');
            setMilestones([]);
            setShowEditProfileModal(false);
            setShowDataMgmtModal(false);
            setShowStorageManagerModal(false);
            showToast(calculatorHistoryCleared
              ? '🧹 已清除應用程式所有資料並還原預設設定'
              : '⚠️ 已還原預設設定，但計算機紀錄無法清除，請檢查本機儲存空間');
          }
        );
      };

      const handleClearLogs = () => {
        requestDataManagementConfirmation(
          '⚠️ 此操作將清除所有照護日誌（餵奶、尿布等紀錄）。確定要繼續嗎？',
          () => {
            setLogs([]);
            showToast('🗑️ 已清除照護日誌');
          }
        );
      };

      const handleClearCareReminders = () => {
        requestDataManagementConfirmation(
          '⚠️ 此操作將清除所有照護提醒。確定要繼續嗎？',
          () => {
            setCareReminders([]);
            notifiedReminderIdsRef.current.clear();
            repeatedReminderToastTimesRef.current.clear();
            resetCareReminderFormDraft();
            showToast('🗑️ 已清除照護提醒');
          }
        );
      };

      const handleClearCareCalendarEvents = () => {
        requestDataManagementConfirmation(
          '⚠️ 此操作將清除所有照護行事曆安排，不會刪除照護提醒或照護日誌。確定要繼續嗎？',
          () => {
            setCareCalendarEvents([]);
            showToast('🗑️ 已清除照護行事曆安排');
          }
        );
      };

      const handleClearBabyProfile = () => {
        requestDataManagementConfirmation(
          '⚠️ 此操作將清除寶寶姓名、性別、出生資料與目前身高體重等基本資料，但不會刪除照護日誌、看診備忘或生長數據。確定要繼續嗎？',
          () => {
            setBabyInfo({
              name: '',
              gender: 'boy',
              gestationalWeeks: '',
              birthWeight: '',
              birthDate: '',
              dueDate: '',
              currentWeight: '',
              currentHeight: '',
              currentHead: '',
              targetDailyMilk: '',
            });
            setShowEditProfileModal(false);
            showToast('🧹 已清除寶寶基本資料');
          }
        );
      };

      const handleClearDoctorNotes = () => {
        requestDataManagementConfirmation(
          '⚠️ 此操作將清除看診摘要與所有看診備忘，但不會刪除筆記。確定要繼續嗎？',
          () => {
            setDoctorNotes([]);
            setDoctorNoteCategory(defaultDoctorNoteCategory);
            setDoctorVisitSummary('');
            setDoctorVisitSummaryDraft('');
            setIsEditingDoctorVisitSummary(false);
            showToast('🗑️ 已清除看診備忘');
          }
        );
      };

      const handleClearNotes = () => {
        requestDataManagementConfirmation(
          '⚠️ 此操作將清除所有筆記與自訂分類，並還原預設分類；不會刪除看診備忘。確定要繼續嗎？',
          () => {
            setNotes([]);
            setNoteCategories(defaultNoteCategories);
            setNoteCategorySuggestions([]);
            setNoteCategory(defaultNoteCategory);
            setIsCustomNoteCategory(false);
            setFilterNoteCategory('全部');
            setEditingNoteId(null);
            clearNotebookFormDraft();
            showToast('🗑️ 已清除筆記本並還原預設分類');
          }
        );
      };

      const handleClearGrowthData = () => {
        requestDataManagementConfirmation(
          '⚠️ 此操作將刪除所有生長測量紀錄，且無法復原。確定要繼續嗎？',
          () => {
            setGrowthHistory([]);
            showToast('🗑️ 已清除所有生長測量紀錄');
          }
        );
      };

      const handleClearMilestones = () => {
        requestDataManagementConfirmation(
          '⚠️ 此操作將清除所有發展里程碑。確定要繼續嗎？',
          () => {
            setMilestones([]);
            showToast('🗑️ 已清除發展里程碑');
          }
        );
      };

      const handleResetMilkSettings = () => {
        requestDataManagementConfirmation(
          '⚠️ 此操作將重設每日奶量進度與目標。確定要繼續嗎？',
          () => {
            const now = new Date();
            const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
            setLogs((prevLogs) => prevLogs.filter(
              (item) => item.type !== 'feeding' || item.date !== today
            ));
            setBabyInfo((prev) => ({ ...prev, targetDailyMilk: '' }));
            showToast('🧴 已重設奶量設定/目標');
          }
        );
      };

      const handleSetThemeMode = mode => {
        const themeModeLabels = { light: '關閉', dark: '開啟', system: '跟隨裝置' };
        const nextIsNightMode = mode === 'dark' || (mode === 'system' && systemPrefersDark);
        setThemeMode(mode);
        setShowThemeMenu(false);
        themeMenuTriggerRef.current?.focus();
        try {
          localStorage.setItem('sun_baby_theme_mode_v1', mode);
          localStorage.setItem('sun_baby_night_mode_v1', String(nextIsNightMode));
          showToast(`✅ 夜間模式：${themeModeLabels[mode]}`);
        } catch (error) {
          console.error('Failed to save theme mode preference:', error);
          showToast(`⚠️ 夜間模式已切換為${themeModeLabels[mode]}，但偏好儲存失敗，重新整理後可能恢復原設定。`);
        }
      };

      const handleResetNightMode = () => {
        requestDataManagementConfirmation(
          '⚠️ 此操作會將夜間模式重設為關閉。確定要繼續嗎？',
          () => {
            try {
              localStorage.removeItem('sun_baby_night_mode_v1');
              localStorage.removeItem('sun_baby_theme_mode_v1');
              setThemeMode('light');
              showToast('🌙 已重設夜間模式設定，目前已關閉。');
            } catch (error) {
              console.error('Failed to reset night mode preference:', error);
              showToast('⚠️ 無法重設夜間模式設定，請稍後再試。');
            }
          }
        );
      };

      const handleResetPdfExportSettings = () => {
        requestDataManagementConfirmation(
          '⚠️ 此操作將重設匯出 PDF 的資料選項、時間範圍與顯示設定。確定要繼續嗎？',
          () => {
            setPdfExportOptions(DEFAULT_PDF_EXPORT_OPTIONS);
            setPdfExportDraft(DEFAULT_PDF_EXPORT_OPTIONS);
            try {
              localStorage.setItem('sun_baby_pdf_export_options_v1', JSON.stringify(DEFAULT_PDF_EXPORT_OPTIONS));
              showToast('📄 已重設匯出 PDF 設定。');
            } catch (error) {
              console.error('Failed to reset PDF export settings:', error);
              showToast('⚠️ 無法重設匯出 PDF 設定，請稍後再試。');
            }
          }
        );
      };

      const handleResetGrowthChartSettings = () => {
        requestDataManagementConfirmation(
          '⚠️ 此操作將重設百分位曲線、基準線與月齡模式顯示設定。確定要繼續嗎？',
          () => {
            setGrowthChartOptions(DEFAULT_GROWTH_CHART_OPTIONS);
            try {
              localStorage.setItem('sun_baby_growth_chart_options_v1', JSON.stringify(DEFAULT_GROWTH_CHART_OPTIONS));
              showToast('📈 已重設生長曲線與月齡模式顯示設定。');
            } catch (error) {
              console.error('Failed to reset growth chart settings:', error);
              showToast('⚠️ 無法儲存生長曲線與月齡模式預設設定，請稍後再試。');
            }
          }
        );
      };

      const handleResetBlessingCardSettings = () => {
        requestDataManagementConfirmation(
          '⚠️ 此操作會將祝福卡片樣式、暱稱與祝福文字還原預設，不會影響照護資料或其他設定。確定要繼續嗎？',
          () => {
            const defaultDraft = { ...DEFAULT_BLESSING_CARD_DRAFT };
            if (!safeSetStorageItem(BLESSING_CARD_DRAFT_STORAGE_KEY, JSON.stringify(defaultDraft))) return;
            setSavedBlessingCardDraft(defaultDraft);
            setBlessingCardTheme(defaultDraft.theme);
            setBlessingCardBabyName(defaultDraft.babyName);
            setBlessingCardMessage(defaultDraft.message);
            showToast('💌 已還原祝福卡片預設設定。');
          }
        );
      };

      const closePdfPasswordModal = () => {
        setShowPdfPasswordModal(false);
        setPdfPassword('');
        setPdfPasswordConfirm('');
        setShowPdfPassword(false);
        setShowPdfPasswordConfirm(false);
        setPdfPasswordError('');
      };

      const handleConfirmPdfPassword = () => {
        if (Array.from(pdfPassword).length < 4 || Array.from(pdfPassword).length > 8) {
          setPdfPasswordError('密碼需為 4 至 8 個字元。');
          return;
        }
        if (pdfPassword !== pdfPasswordConfirm) {
          setPdfPasswordError('兩次輸入的密碼不一致，請重新確認。');
          return;
        }
        setShowPdfPasswordModal(false);
        handleDownloadPDF(pdfPassword);
        setPdfPassword('');
        setPdfPasswordConfirm('');
        setShowPdfPassword(false);
        setShowPdfPasswordConfirm(false);
        setPdfPasswordError('');
      };

      const getPdfRecordDate = record => {
        if (typeof record?.date === 'string') {
          const match = record.date.match(/^\d{4}-\d{2}-\d{2}/);
          if (match) return match[0];
        }
        if (typeof record?.createdAt === 'string') {
          const match = record.createdAt.match(/\d{4}-\d{2}-\d{2}/);
          if (match) return match[0];
        }
        return '';
      };

      const getPdfRecordRange = options => {
        const now = new Date();
        const rangeEnd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        let rangeStart = '';
        if (options.range === '7' || options.range === '30' || options.range === '90') {
          const start = parseDateOnly(rangeEnd);
          if (start) {
            start.setDate(start.getDate() - (Number(options.range) - 1));
            rangeStart = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;
          }
        } else if (options.range === 'custom') {
          rangeStart = options.startDate;
        }

        const startDate = options.range === 'custom' ? options.startDate : rangeStart;
        const endDate = options.range === 'custom' ? options.endDate : rangeEnd;
        const isValid = options.range !== 'custom'
          || Boolean(startDate && endDate && startDate <= endDate);

        return {
          isValid,
          includesRecord: record => {
            if (options.range === 'all') return true;
            if (!isValid) return false;
            const recordDate = getPdfRecordDate(record);
            if (!recordDate) return false;
            if (startDate && recordDate < startDate) return false;
            if (endDate && recordDate > endDate) return false;
            return true;
          }
        };
      };

      const calculatePdfPageEstimate = options => {
        const dateRange = getPdfRecordRange(options);
        if (!dateRange.isValid) return { isValidRange: false, pagesBySection: {}, totalPages: null };

        const pdfGrowthHistory = growthHistory.filter(dateRange.includesRecord);
        const pdfLogs = filterPdfCareLogs(logs.filter(dateRange.includesRecord), options);
        const pdfCareCalendarEvents = careCalendarEvents.filter(dateRange.includesRecord);
        const pdfDoctorNotes = doctorNotes.filter(dateRange.includesRecord);
        const pdfNotes = notes.filter(dateRange.includesRecord);
        const estimateTextHeight = (value, charsPerLine, lineHeight = 13) => (
          Math.max(1, Math.ceil(Array.from(String(value || '')).length / charsPerLine)) * lineHeight
        );
        const estimateRowsHeight = (items, getText, charsPerLine) => items.length === 0
          ? 26
          : items.reduce((height, item) => (
            height + 12 + estimateTextHeight(getText(item), charsPerLine)
          ), 0);
        const sectionHeights = [];
        const addSection = (key, height) => {
          if (options[key]) sectionHeights.push({ key, height });
        };

        addSection('profile', 92);
        addSection('growthRecords', 40 + estimateRowsHeight(
          pdfGrowthHistory,
          record => [record.date, record.time, record.weight, record.height, record.head, record.notes].filter(Boolean).join(' '),
          32
        ) + 14);
        addSection('growthChart', 62 + 3 * 286);
        addSection('milestones', 40 + estimateRowsHeight(
          milestones,
          milestone => milestone.text || '',
          48
        ) + 14);
        addSection('todayMilkProgress', 100);
        addSection('careReminders', 40 + estimateRowsHeight(
          careReminders,
          reminder => reminder.title || '照護提醒',
          30
        ) + 14);
        addSection('careCalendar', 40 + estimateRowsHeight(
          pdfCareCalendarEvents,
          event => [event.date, event.time, CARE_CALENDAR_EVENT_TYPES[event.category], event.title, event.notes].filter(Boolean).join(' '),
          42
        ) + 14);
        addSection('careLogs', 40 + estimateRowsHeight(
          pdfLogs,
          log => [
            log.date,
            formatCareLogDetail(log),
            formatCareLogSupplement(log),
            formatCareLogAmount(log)
          ].filter(Boolean).join(' '),
          42
        ) + 14);
        addSection('doctor', 68
          + estimateTextHeight(doctorVisitSummary.trim(), 76)
          + estimateRowsHeight(
            pdfDoctorNotes,
            note => [note.date, note.category || note.tag, note.question, note.answer].filter(Boolean).join(' '),
            58
          ));
        addSection('notes', 40 + (pdfNotes.length === 0
          ? 26
          : pdfNotes.reduce((height, note) => (
            height + 30
              + estimateTextHeight(`${note.category || ''} ${note.title || ''} ${note.createdAt || ''}`, 54)
              + estimateTextHeight(note.content || '', 60)
          ), 0)) + 14);

        const pageContentHeight = 758;
        const pagesBySection = {};
        let contentHeight = 128;
        sectionHeights.forEach(({ key, height }) => {
          const firstPage = Math.floor(contentHeight / pageContentHeight) + 1;
          const lastPage = Math.floor((contentHeight + Math.max(1, height) - 1) / pageContentHeight) + 1;
          pagesBySection[key] = Math.max(1, lastPage - firstPage + 1);
          contentHeight += height + 14;
        });
        contentHeight += 36;

        return {
          isValidRange: true,
          pagesBySection,
          totalPages: Math.max(1, Math.ceil(contentHeight / pageContentHeight))
        };
      };

      const pdfPageEstimate = React.useMemo(
        () => calculatePdfPageEstimate(pdfExportDraft),
        [pdfExportDraft, growthHistory, logs, doctorNotes, doctorVisitSummary, notes, milestones, careReminders, careCalendarEvents, vaccinationLogs, solidFoodLogs]
      );

      const handleDownloadPDF = async (password) => {
        if (pdfExportOptions.range === 'custom' && (!pdfExportOptions.startDate || !pdfExportOptions.endDate)) {
          openPdfSettingsModal();
          showToast('⚠️ 請先選擇自訂匯出的開始與結束日期。', 'info');
          return;
        }
        if (pdfExportOptions.range === 'custom' && pdfExportOptions.startDate > pdfExportOptions.endDate) {
          openPdfSettingsModal();
          showToast('⚠️ 開始日期不可晚於結束日期。', 'info');
          return;
        }
        if (pdfExportOptions.encryptPdf && (typeof password !== 'string' || Array.from(password).length < 4 || Array.from(password).length > 8)) {
          setPdfPassword('');
          setPdfPasswordConfirm('');
          setPdfPasswordError('');
          setShowPdfPasswordModal(true);
          return;
        }
        setIsExporting(true);
        showToast('📄 正在生成 PDF 報告，請稍候...');
        let exportFinished = false;
        let exportTimeoutId = null;
        let exportUnhandledRejectionHandler = null;
        const finishExport = (succeeded, failureMessage = null) => {
          if (exportFinished) return;
          exportFinished = true;
          if (exportTimeoutId !== null) window.clearTimeout(exportTimeoutId);
          if (exportUnhandledRejectionHandler) {
            window.removeEventListener('unhandledrejection', exportUnhandledRejectionHandler);
          }
          setIsExporting(false);
          setPdfPassword('');
          setPdfPasswordConfirm('');
          showToast(succeeded
            ? '✅ PDF 報告已順利匯出下載！'
            : failureMessage || '❌ PDF 報告產生失敗，請稍後再試。若問題持續發生，請確認瀏覽器可正常下載檔案。');
        };
        try {
          await loadLocalScript('./js/pdfmake.min.js', () => window.pdfMake);
          await loadLocalScript('./js/pdfmake-vfs.js', () => window.pdfMake && window.pdfMake.vfs && window.pdfMake.vfs['NotoSansTC-Variable.ttf']);
          if (!window.pdfMake || !window.pdfMake.vfs || !window.pdfMake.vfs['NotoSansTC-Variable.ttf']) {
            throw new Error('PDFMake 或繁體中文字型尚未載入。');
          }

          const pdfRecordRange = getPdfRecordRange(pdfExportOptions);
          const pdfGrowthHistory = growthHistory.filter(pdfRecordRange.includesRecord);
          const pdfLogs = filterPdfCareLogs(logs.filter(pdfRecordRange.includesRecord), pdfExportOptions);
          const pdfCareCalendarEvents = careCalendarEvents
            .filter(pdfRecordRange.includesRecord)
            .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
          const pdfDoctorNotes = doctorNotes.filter(pdfRecordRange.includesRecord);
          const pdfNotes = notes.filter(pdfRecordRange.includesRecord);
          const pdfCareReminders = [...careReminders]
            .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
          const pdfExportDate = getLocalDateInputValue();
          const pdfExportNow = Date.now();

          const pdfMake = window.pdfMake;
          pdfMake.fonts = Object.assign({}, pdfMake.fonts || {}, {
            // MicrosoftJhengHei is the document-wide family alias; the bundled OFL font supplies full Traditional Chinese glyph coverage.
            MicrosoftJhengHei: {
              normal: 'NotoSansTC-Variable.ttf',
              bold: 'NotoSansTC-Variable.ttf',
              italics: 'NotoSansTC-Variable.ttf',
              bolditalics: 'NotoSansTC-Variable.ttf'
            }
          });

          const growthChartMetrics = [
            { key: 'weight', label: '體重', unit: 'kg', minY: GrowthChartScale.METRIC_DOMAINS.weight.min, maxY: GrowthChartScale.METRIC_DOMAINS.weight.max, yTicks: [0, 2, 4, 6, 8, 10, 12, 14, 16] },
            { key: 'height', label: '身長', unit: 'cm', minY: 35, maxY: 95, yTicks: [35, 45, 55, 65, 75, 85, 95] },
            { key: 'head', label: '頭圍', unit: 'cm', minY: 25, maxY: 52, yTicks: [25, 30, 35, 40, 45, 50] }
          ];
          const growthChartColors = ['#cbd5e1', '#94a3b8', '#3b82f6', '#94a3b8', '#cbd5e1'];
          const growthChartPercentiles = ['3%', '15%', '50%', '85%', '97%'];
          const createGrowthChartSvg = metricConfig => {
            const chartWidth = 600;
            const chartHeight = 300;
            const chartPadding = { top: 20, right: 32, bottom: 48, left: 52 };
            const plotBottom = chartHeight - chartPadding.bottom;
            const referenceData = (WHO_GROWTH_DATA[babyInfo.gender] || WHO_GROWTH_DATA.boy)[metricConfig.key];
            const points = pdfGrowthHistory
              .filter(record => record.plotOnChart !== false)
              .map(record => {
                const rawValue = parseFloat(record[metricConfig.key]);
                const value = !Number.isFinite(rawValue) ? null : metricConfig.key === 'weight' && rawValue > 30 ? rawValue / 1000 : rawValue;
                const date = sanitizeDateStr(record.date);
                if (value === null || !babyInfo.dueDate || !parseDateOnly(date)) return null;
                const age = getAgesForDate(date, babyInfo.birthDate, babyInfo.dueDate);
                return { age: age.correctedDays / 30.4375, value };
              })
              .filter(point => point !== null && point.value >= metricConfig.minY && point.value <= metricConfig.maxY)
              .sort((a, b) => a.age - b.age);
            const minX = Math.min(-2, Math.floor((points.length ? Math.min(...points.map(point => point.age)) : 0) - 0.5));
            const maxX = GrowthChartScale.getGrowthChartMaxMonth(points.length ? Math.max(...points.map(point => point.age)) : 12);
            const xScale = month => chartPadding.left + ((month - minX) / (maxX - minX)) * (chartWidth - chartPadding.left - chartPadding.right);
            const yScale = value => GrowthChartScale.mapValueToY(value, { min: metricConfig.minY, max: metricConfig.maxY }, chartHeight, chartPadding);
            const svg = [
              `<svg xmlns="http://www.w3.org/2000/svg" width="${chartWidth}" height="${chartHeight}" viewBox="0 0 ${chartWidth} ${chartHeight}">`,
              `<rect x="0" y="0" width="${chartWidth}" height="${chartHeight}" fill="#ffffff"/>`
            ];
            metricConfig.yTicks.forEach(value => {
              const y = yScale(value);
              svg.push(`<line x1="${chartPadding.left}" y1="${y}" x2="${chartWidth - chartPadding.right}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>`);
              svg.push(`<text x="${chartPadding.left - 8}" y="${y + 4}" text-anchor="end" font-family="sans-serif" font-size="11" fill="#475569">${value}</text>`);
            });
            const monthTicks = [];
            for (let month = Math.ceil(minX / 6) * 6; month <= maxX; month += 6) {
              monthTicks.push(month);
            }
            if (monthTicks[monthTicks.length - 1] !== maxX) monthTicks.push(maxX);
            monthTicks.forEach(month => {
              const x = xScale(month);
              svg.push(`<line x1="${x}" y1="${chartPadding.top}" x2="${x}" y2="${plotBottom}" stroke="#f1f5f9" stroke-width="1"/>`);
              if (month >= 0) {
                svg.push(`<text x="${x}" y="${plotBottom + 18}" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#475569">${month}</text>`);
              }
            });
            if (showZeroBaseline && minX <= 0 && maxX >= 0) {
              const zeroX = xScale(0);
              svg.push(`<line x1="${zeroX}" y1="${chartPadding.top}" x2="${zeroX}" y2="${plotBottom}" stroke="#d97706" stroke-width="2" stroke-dasharray="6 3"/>`);
            }
            if (showPercentiles && babyInfo.dueDate) {
              [1, 2, 3, 4, 5].forEach((percentileIndex, index) => {
                const path = referenceData.map((row, rowIndex) => (
                  `${rowIndex === 0 ? 'M' : 'L'} ${xScale(row[0]).toFixed(2)} ${yScale(row[percentileIndex]).toFixed(2)}`
                )).join(' ');
                svg.push(`<path d="${path}" fill="none" stroke="${growthChartColors[index]}" stroke-width="${percentileIndex === 3 ? 2 : 1.5}"${percentileIndex === 3 ? '' : ' stroke-dasharray="4 3"'}/>`);
                const last = referenceData[referenceData.length - 1];
                svg.push(`<text x="${(xScale(last[0]) + 4).toFixed(2)}" y="${(yScale(last[percentileIndex]) + 3).toFixed(2)}" font-family="sans-serif" font-size="9" fill="#64748b">${growthChartPercentiles[index]}</text>`);
              });
            }
            if (points.length > 1) {
              const path = points.map((point, index) => (
                `${index === 0 ? 'M' : 'L'} ${xScale(point.age).toFixed(2)} ${yScale(point.value).toFixed(2)}`
              )).join(' ');
              svg.push(`<path d="${path}" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
            }
            points.forEach(point => {
              svg.push(`<circle cx="${xScale(point.age).toFixed(2)}" cy="${yScale(point.value).toFixed(2)}" r="5" fill="#f59e0b" stroke="#ffffff" stroke-width="2"/>`);
            });
            svg.push(`<line x1="${chartPadding.left}" y1="${plotBottom}" x2="${chartWidth - chartPadding.right}" y2="${plotBottom}" stroke="#64748b" stroke-width="1.5"/>`);
            svg.push('</svg>');
            return { svg: svg.join(''), pointsCount: points.length, hasNegativeAgePoints: points.some(point => point.age < 0) };
          };
          const growthCharts = pdfExportOptions.growthChart ? growthChartMetrics.map(metricConfig => ({
            ...metricConfig,
            ...createGrowthChartSvg(metricConfig)
          })) : [];

          const docDefinition = {
            pageSize: 'A4',
            ...(pdfExportOptions.encryptPdf ? { userPassword: password, version: '1.7ext3' } : {}),
            // 頁面留白，避免表格與卡片貼近紙張邊緣。
            pageMargins: [40, 42, 40, 42],
            ...(pdfExportOptions.showPageNumbers ? {
              footer: (currentPage, pageCount) => ({
                text: `第 ${currentPage} 頁，共 ${pageCount} 頁`,
                alignment: 'center',
                margin: [0, 10, 0, 0],
                fontSize: 10
              })
            } : {}),
            defaultStyle: {
              font: 'MicrosoftJhengHei',
              fontSize: 12,
              color: '#000000',
              bold: true
            },
            styles: {
              title: { fontSize: 20, color: '#000000', bold: true, margin: [0, 0, 0, 4] },
              babyName: { fontSize: 14, color: '#000000', bold: true },
              subtitle: { fontSize: 10, color: '#000000', bold: true, margin: [0, 2, 0, 0] },
              sectionTitle: { fontSize: 14, color: '#000000', bold: true, margin: [0, 0, 0, 7] },
              fact: { fontSize: 12, bold: true, margin: [0, 0, 7, 0] },
              factLast: { fontSize: 12, bold: true, margin: [0, 2, 0, 0] },
              tableHeader: { fontSize: 11, bold: true, fillColor: '#F1F5F9', margin: [5, 6, 5, 6] },
              tableCell: { fontSize: 11, bold: true, margin: [5, 6, 5, 6] },
              muted: { fontSize: 10, color: '#000000', bold: true },
              emptyState: { fontSize: 12, color: '#000000', bold: true },
              listItem: { fontSize: 12, bold: true, margin: [0, 0, 5, 0] },
              answered: { color: '#000000', bold: true },
              unanswered: { color: '#000000', bold: true },
              noteTitle: { fontSize: 12, color: '#000000', bold: true, margin: [0, 0, 3, 0] },
              noteContent: { fontSize: 12, color: '#000000', bold: true, margin: [0, 2, 0, 0] },
              footer: { fontSize: 10, color: '#000000', bold: true, alignment: 'center', margin: [0, 14, 0, 0] }
            },
            content: [
              {
                text: '巴掌小太陽·早產兒門診照護與生長報告',
                style: 'title',
                alignment: 'center',
                margin: [0, 6, 0, 18]
              },
              {
                columns: [
                  pdfExportOptions.showExportTime
                    ? {
                        width: '*',
                        text: `匯出時間：${formatLocalDateTime()}`,
                        style: 'subtitle'
                      }
                    : { width: '*', text: '', style: 'subtitle' },
                  {
                    width: 'auto',
                    alignment: 'right',
                    stack: [
                      { text: `${babyInfo.name || '小太陽'} 寶寶`, style: 'babyName' },
                      {
                        text: `${babyInfo.gender === 'girl' ? '女寶' : '男寶'} | ${ageData.correctedText.replace(/^矯正 /, '矯正月齡 ')}`,
                        style: 'subtitle'
                      }
                    ]
                  }
                ],
                columnGap: 16,
                margin: [0, 0, 0, 8]
              },
              {
                canvas: [
                  { type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 0.5, lineColor: '#CBD5E1' }
                ],
                margin: [0, 0, 0, 14]
              },
              ...(pdfExportOptions.profile ? [{
                table: {
                  widths: ['*'],
                  body: [[
                    {
                      fillColor: '#FFFBEB',
                      // 內距讓單格 table 呈現卡片留白。
                      margin: [12, 12, 12, 5],
                      stack: [
                        {
                          columns: [
                            {
                              width: '*',
                              stack: [
                                { text: [{ text: '實際出生日：', bold: true }, babyInfo.birthDate || '未填寫'], style: 'fact' },
                                {
                                  text: [
                                    { text: '出生週數：', bold: true },
                                    babyInfo.gestationalWeeks ? `${babyInfo.gestationalWeeks} 週` : '未填寫'
                                  ],
                                  style: 'fact'
                                },
                                { text: [{ text: '實際月齡：', bold: true }, ageData.chronoText.replace(/^實際\s*/, '')], style: 'fact' }
                              ]
                            },
                            {
                              width: '*',
                              stack: [
                                { text: [{ text: '預產期：', bold: true }, babyInfo.dueDate || '未填寫'], style: 'fact' },
                                {
                                  text: [
                                    { text: '出生體重：', bold: true },
                                    babyInfo.birthWeight ? `${babyInfo.birthWeight} g` : '未填寫'
                                  ],
                                  style: 'fact'
                                }
                              ]
                            }
                          ],
                          columnGap: 12
                        },
                        {
                          text: [
                            { text: '當前體重/身長/頭圍：', bold: true },
                            `${babyInfo.currentWeight ? `${babyInfo.currentWeight} kg` : '—'} / ${
                              babyInfo.currentHeight ? `${babyInfo.currentHeight} cm` : '—'
                            } / ${babyInfo.currentHead ? `${babyInfo.currentHead} cm` : '—'}`
                          ],
                          style: 'factLast'
                        }
                      ]
                    }
                  ]]
                },
                layout: { hLineWidth: () => 0, vLineWidth: () => 0 },
                margin: [0, 0, 0, 16]
              }] : []),
              ...(pdfExportOptions.growthRecords ? [{
                stack: [
                  { text: '歷史測量紀錄表', style: 'sectionTitle' },
                  pdfGrowthHistory.length === 0
                    ? { text: '尚無測量紀錄', style: 'emptyState', margin: [0, 0, 0, 10] }
                    : {
                        table: {
                          headerRows: 1,
                          widths: [110, 74, 74, 74, '*'],
                          dontBreakRows: true,
                          body: [
                            [
                              { text: '日期／時間', style: 'tableHeader' },
                              { text: '體重 (kg)', style: 'tableHeader' },
                              { text: '身長 (cm)', style: 'tableHeader' },
                              { text: '頭圍 (cm)', style: 'tableHeader' },
                              { text: '備註', style: 'tableHeader' }
                            ],
                            ...pdfGrowthHistory.map((rec) => [
                              { text: `${rec.date || '—'}${rec.time ? ` ${rec.time}` : ''}`, style: 'tableCell' },
                              { text: rec.weight || '—', style: 'tableCell' },
                              { text: rec.height || '—', style: 'tableCell' },
                              { text: rec.head || '—', style: 'tableCell' },
                              { text: rec.notes || '—', style: 'tableCell' }
                            ])
                          ]
                        },
                        layout: {
                          hLineColor: () => '#E2E8F0',
                          vLineColor: () => '#E2E8F0',
                          hLineWidth: () => 0.5,
                          vLineWidth: () => 0.5
                        },
                        margin: [0, 0, 0, 14]
                      }
                ]
              }] : []),
              ...(pdfExportOptions.growthChart ? [{
                stack: [
                      { text: '生長曲線', style: 'sectionTitle' },
                      { text: `X 軸為矯正月齡（預產期為 0 個月），Y 軸單位見各圖標題；橘色為寶寶測量點；${showPercentiles && babyInfo.dueDate ? '曲線標示 3%、15%、50%、85%、97% 百分位' : showPercentiles ? '尚未設定預產期，百分位參考曲線未顯示' : '百分位參考曲線依目前圖表設定隱藏'}；${showZeroBaseline ? '橘色虛線為 0 個月基準線' : '0 個月基準線依目前圖表設定隱藏'}。${growthCharts.some(chart => chart.hasNegativeAgePoints) ? 'WHO 參考曲線以足月出生嬰兒為參考；預產期前的測量點僅供趨勢查看，不提供 WHO 百分位判讀，請由醫療團隊使用適合早產兒的生長曲線評估。' : ''}資料沿用 WHO 官方參考曲線，僅供趨勢參考，請由醫療專業人員判讀。`, style: 'muted', margin: [0, 0, 0, 8] },
                      ...growthCharts.map(chart => ({
                        unbreakable: true,
                        stack: [
                          {
                            columns: [
                              { text: `${chart.label}（${chart.unit}）`, width: 'auto' },
                              { text: '|', width: 'auto', alignment: 'center', margin: [0, 0, 8, 0] },
                              { text: '矯正月齡', width: 'auto' }
                            ],
                            columnGap: 0,
                            style: 'noteTitle',
                            margin: [0, 8, 0, 3]
                          },
                          { svg: chart.svg, fit: [510, 250], margin: [0, 0, 0, 2] },
                          ...(chart.pointsCount === 0 ? [{ text: `目前沒有可繪製的矯正月齡測量點${babyInfo.dueDate ? '' : '；請先設定預產期'}；百分位參考曲線${showPercentiles ? '仍有顯示' : '已依目前圖表設定隱藏'}；0 個月基準線${showZeroBaseline ? '仍有顯示' : '已依目前圖表設定隱藏'}。`, style: 'muted', margin: [0, 0, 0, 6] }] : [])
                        ]
                      }))
                ],
                margin: [0, 0, 0, 14]
              }] : []),
              ...(pdfExportOptions.milestones ? [{
                stack: [
                  { text: '矯正月齡發展里程碑檢核', style: 'sectionTitle' },
                  milestones.length === 0
                    ? { text: '尚無發展里程碑', style: 'emptyState', margin: [0, 0, 0, 10] }
                    : {
                        table: {
                          headerRows: 1,
                          widths: [78, '*'],
                          dontBreakRows: true,
                          body: [
                            [
                              { text: '檢核狀態', style: 'tableHeader' },
                              { text: '發展里程碑', style: 'tableHeader' }
                            ],
                            ...milestones.map(milestone => [
                              { text: milestone.done ? '已完成' : '未完成', style: 'tableCell' },
                              { text: milestone.text || '—', style: 'tableCell' }
                            ])
                          ]
                        },
                        layout: {
                          hLineColor: () => '#E2E8F0',
                          vLineColor: () => '#E2E8F0',
                          hLineWidth: () => 0.5,
                          vLineWidth: () => 0.5
                        },
                        margin: [0, 0, 0, 14]
                      }
                ]
              }] : []),
              ...(pdfExportOptions.todayMilkProgress ? [{
                stack: [
                      { text: '今日總奶量進度', style: 'sectionTitle' },
                      { text: `日期：${pdfExportDate}`, style: 'listItem' },
                      {
                        text: `已記錄奶量：${todayTotalMilk} ml / 每日目標：${targetMilkNum > 0 ? `${targetMilkNum} ml` : '未設定'}`,
                        style: 'listItem'
                      },
                      {
                        text: targetMilkNum > 0 ? `已達成每日目標的 ${milkPercent}%` : '尚未設定每日目標奶量',
                        style: 'muted',
                        margin: [0, 0, 0, 10]
                      }
                ]
              }] : []),
              ...(pdfExportOptions.careReminders ? [{
                stack: [
                      { text: '照護提醒', style: 'sectionTitle' },
                      pdfCareReminders.length === 0
                        ? { text: '目前沒有未完成的照護提醒', style: 'emptyState', margin: [0, 0, 0, 10] }
                        : {
                            table: {
                              headerRows: 1,
                              widths: [62, '*', 110, 66],
                              dontBreakRows: true,
                              body: [
                                [
                                  { text: '狀態', style: 'tableHeader' },
                                  { text: '提醒事項', style: 'tableHeader' },
                                  { text: '提醒時間', style: 'tableHeader' },
                                  { text: '重複間隔', style: 'tableHeader' }
                                ],
                                ...pdfCareReminders.map(reminder => {
                                  const repeatInterval = getCareReminderRepeatInterval(reminder);
                                  return [
                                    { text: new Date(reminder.dueAt).getTime() <= pdfExportNow ? '已到期' : '預定', style: 'tableCell' },
                                    { text: reminder.title || '照護提醒', style: 'tableCell' },
                                    { text: formatReminderDateTimeInput(new Date(reminder.dueAt)).replace('T', ' '), style: 'tableCell' },
                                    {
                                      text: repeatInterval === null
                                        ? '—'
                                        : repeatInterval % 60 === 0
                                          ? `${repeatInterval / 60} 小時`
                                          : `${repeatInterval} 分鐘`,
                                      style: 'tableCell'
                                    }
                                  ];
                                })
                              ]
                            },
                            layout: {
                              hLineColor: () => '#E2E8F0',
                              vLineColor: () => '#E2E8F0',
                              hLineWidth: () => 0.5,
                              vLineWidth: () => 0.5
                            },
                            margin: [0, 0, 0, 14]
                          }
                ]
              }] : []),
              ...(pdfExportOptions.careCalendar ? [{
                stack: [
                  { text: '照護行事曆安排', style: 'sectionTitle' },
                  pdfCareCalendarEvents.length === 0
                    ? { text: '尚無照護行事曆安排', style: 'emptyState', margin: [0, 0, 0, 10] }
                    : {
                        table: {
                          headerRows: 1,
                          widths: ['auto', 'auto', 'auto', '*', '*'],
                          dontBreakRows: true,
                          body: [
                            [
                              { text: '日期', style: 'tableHeader' },
                              { text: '時間', style: 'tableHeader' },
                              { text: '類別', style: 'tableHeader' },
                              { text: '安排', style: 'tableHeader' },
                              { text: '備註', style: 'tableHeader' }
                            ],
                            ...pdfCareCalendarEvents.map(event => [
                              { text: event.date, style: 'tableCell' },
                              { text: event.time || '—', style: 'tableCell' },
                              { text: CARE_CALENDAR_EVENT_TYPES[event.category] || '其他', style: 'tableCell' },
                              { text: event.title, style: 'tableCell' },
                              { text: event.notes || '—', style: 'tableCell' }
                            ])
                          ]
                        },
                        layout: {
                          hLineColor: () => '#E2E8F0',
                          vLineColor: () => '#E2E8F0',
                          hLineWidth: () => 0.5,
                          vLineWidth: () => 0.5
                        },
                        margin: [0, 0, 0, 14]
                      }
                ]
              }] : []),
              ...(pdfExportOptions.careLogs ? [{
                stack: [
                      { text: '照護日誌', style: 'sectionTitle' },
                  pdfLogs.length === 0
                    ? {
                        text: pdfCareLogTypeOptions.some(({ key }) => pdfExportOptions.careLogTypes[key])
                          ? '尚無照護日誌'
                          : '未選取任何照護日誌類型',
                        style: 'emptyState',
                        margin: [0, 0, 0, 10]
                      }
                    : {
                        table: {
                          headerRows: 1,
                          widths: ['auto', 'auto', 'auto', '*', 'auto'],
                          dontBreakRows: true,
                          body: [
                            [
                              { text: '日期', style: 'tableHeader' },
                              { text: '時間', style: 'tableHeader' },
                              { text: '類型', style: 'tableHeader' },
                              { text: '內容', style: 'tableHeader' },
                              { text: '數量', style: 'tableHeader' }
                            ],
                            ...pdfLogs.map((log) => [
                              { text: log.date || '未設定日期', style: 'tableCell' },
                              { text: format24HourTime(log.time) || '—', style: 'tableCell' },
                              { text: careLogTypeLabels[log.type] || log.type || '其他', style: 'tableCell' },
                              { text: [formatCareLogDetail(log), formatCareLogSupplement(log)].filter(Boolean).join('\n'), style: 'tableCell' },
                              { text: formatCareLogAmount(log) || '—', style: 'tableCell' }
                            ])
                          ]
                        },
                        layout: {
                          hLineColor: () => '#E2E8F0',
                          vLineColor: () => '#E2E8F0',
                          hLineWidth: () => 0.5,
                          vLineWidth: () => 0.5
                        },
                        margin: [0, 0, 0, 14]
                      }
                ]
              }] : []),
              ...(pdfExportOptions.doctor ? [{
                stack: [
                  { text: '看診摘要', style: 'sectionTitle' },
                  doctorVisitSummary.trim()
                    ? { text: doctorVisitSummary.trim(), style: 'listItem', margin: [0, 0, 0, 10] }
                    : { text: '尚未填寫', style: 'emptyState', margin: [0, 0, 0, 10] }
                ]
              },
              {
                stack: [
                  { text: '門診提問與看診備忘', style: 'sectionTitle' },
                  pdfDoctorNotes.length === 0
                    ? { text: '無門診提問紀錄', style: 'emptyState', margin: [0, 0, 0, 10] }
                    : {
                        ul: pdfDoctorNotes.map((note) => ({
                          text: [
                            {
                              text: `${note.date || '未設定日期'} ${format24HourTime(note.time)}｜${
                                note.category || note.tag || '門診提問'
                              }｜${note.question}${note.answer ? `\n醫師答覆：${note.answer}` : ''}\n`
                            },
                            {
                              text: note.answered ? '醫師解答' : '尚未解答',
                              style: note.answered ? 'answered' : 'unanswered'
                            }
                          ],
                          style: 'listItem'
                        })),
                        margin: [0, 0, 0, 12]
                      }
                ]
              }] : []),
              ...(pdfExportOptions.notes ? [{
                stack: [
                  { text: '筆記本', style: 'sectionTitle' },
                  pdfNotes.length === 0
                    ? { text: '無筆記紀錄', style: 'emptyState', margin: [0, 0, 0, 10] }
                    : {
                        stack: pdfNotes.map((note) => ({
                          table: {
                            widths: ['*'],
                            body: [[
                              {
                                fillColor: '#F8FAFC',
                                margin: [9, 8, 9, 8],
                                stack: [
                                  {
                                    text: [
                                      { text: `${note.category} ${getNoteDisplayTitle(note)} `, bold: true },
                                      { text: `(${note.createdAt})`, style: 'muted' }
                                    ],
                                    style: 'noteTitle'
                                  },
                                  ...(note.content
                                    ? [{ text: note.content, style: 'noteContent' }]
                                    : [])
                                ]
                              }
                            ]]
                          },
                          layout: { hLineWidth: () => 0, vLineWidth: () => 0 },
                          margin: [0, 0, 0, 7]
                        }))
                      }
                ],
                margin: [0, 0, 0, 6]
              }] : []),
              {
                text: '本報告由「巴掌小太陽 · 早產兒照護小幫手」自動生成，僅供看診時輔助醫療團隊參考。',
                style: 'footer'
              }
            ]
          };

          const filename = `${babyInfo.name || '寶寶'}_巴掌小太陽·早產兒門診照護與生長報告_${formatLocalDateTimeForFileName()}.pdf`;
          exportTimeoutId = window.setTimeout(() => {
            console.error(new Error('PDF export did not complete within 60 seconds.'));
            finishExport(false, '❌ PDF 報告產生或下載逾時，請稍後再試。若問題持續發生，請確認瀏覽器可正常下載檔案。');
          }, 60000);
          exportUnhandledRejectionHandler = (event) => {
            const error = event.reason;
            console.error('Asynchronous PDF export failure:', error);
            const detail = error instanceof Error ? error.message : String(error || '');
            const failureMessage = detail
              ? `❌ PDF 報告產生失敗：${detail.slice(0, 100)}`
              : '❌ PDF 報告產生失敗，請檢查報告內容後再試。';
            finishExport(false, failureMessage);
          };
          window.addEventListener('unhandledrejection', exportUnhandledRejectionHandler);
          pdfMake.createPdf(docDefinition).download(filename, () => {
            finishExport(true);
          });
        } catch (err) {
          console.error(err);
          finishExport(false);
        }
      };

      const ageData = React.useMemo(() => {
        return calculateAges(babyInfo.birthDate, babyInfo.dueDate);
      }, [babyInfo.birthDate, babyInfo.dueDate]);

      const latestWeightDisplay = React.useMemo(() => {
        const latestEntry = [...growthHistory]
          .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
          // Treat an explicitly-set empty string as a valid value (so clearing a value shows as "—")
          .find(item => typeof item.weight !== 'undefined' && item.weight !== null);
        return latestEntry ? latestEntry.weight : '';
      }, [growthHistory]);

      const getLocalDateInputValue = () => {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      };
      const getLocalTimeInputValue = () => {
        const now = new Date();
        return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      };
      const format24HourTime = (value) => {
        const match = String(value || '').match(/^(\d{1,2}):(\d{2})/);
        return match ? `${String(Number(match[1])).padStart(2, '0')}:${match[2]}` : '';
      };
      const [newDoctorQuestion, setNewDoctorQuestion] = React.useState('');
      const [newDoctorAnswer, setNewDoctorAnswer] = React.useState('');
      const [editingDoctorNoteId, setEditingDoctorNoteId] = React.useState(null);
      const [doctorNoteDate, setDoctorNoteDate] = React.useState(getLocalDateInputValue);
      const [doctorNoteTime, setDoctorNoteTime] = React.useState(getLocalTimeInputValue);
      const [doctorNoteCategory, setDoctorNoteCategory] = React.useState(() => (
        normalizeDoctorNoteCategorySelection(localStorage.getItem(doctorNoteCategoryStorageKey))
      ));
      React.useEffect(() => {
        safeSetStorageItem(doctorNoteCategoryStorageKey, doctorNoteCategory);
      }, [doctorNoteCategory]);
      const doctorNoteInitialDraftRef = React.useRef({
        date: doctorNoteDate,
        time: doctorNoteTime,
        category: doctorNoteCategory,
        question: newDoctorQuestion,
        answer: newDoctorAnswer
      });
      const getDoctorNoteDraft = () => ({
        date: doctorNoteDate,
        time: doctorNoteTime,
        category: doctorNoteCategory,
        question: newDoctorQuestion,
        answer: newDoctorAnswer
      });
      const hasDoctorNoteDraftChanges = () => (
        JSON.stringify(getDoctorNoteDraft()) !== JSON.stringify(doctorNoteInitialDraftRef.current)
      );
      const [showAddLogModal, setShowAddLogModal] = React.useState(false);
      const [editingLogId, setEditingLogId] = React.useState(null);
      const [newLogType, setNewLogType] = React.useState('feeding');
      const [newLogDate, setNewLogDate] = React.useState(getLocalDateInputValue);
      const [newLogTime, setNewLogTime] = React.useState(getLocalTimeInputValue);
      const [newLogDetail, setNewLogDetail] = React.useState('');
      const [newLogNotes, setNewLogNotes] = React.useState('');
      const [newLogMilkType, setNewLogMilkType] = React.useState('');
      const [newLogCustomMilkType, setNewLogCustomMilkType] = React.useState('');
      const [newLogFeedingMethod, setNewLogFeedingMethod] = React.useState('');
      const [newLogCustomFeedingMethod, setNewLogCustomFeedingMethod] = React.useState('');
      const [newLogAmount, setNewLogAmount] = React.useState('');
      const [newLogTemperature, setNewLogTemperature] = React.useState('');
      const [newLogTemperatureMethod, setNewLogTemperatureMethod] = React.useState('');
      const [newLogTemperatureMethodCustom, setNewLogTemperatureMethodCustom] = React.useState('');
      const [showVaccinationModal, setShowVaccinationModal] = React.useState(false);
      const [showSolidFoodModal, setShowSolidFoodModal] = React.useState(false);
      const [vaccinationForm, setVaccinationForm] = React.useState({
        vaccineName: '', doseNumber: 1, dose: '', doseUnit: 'ml', customDoseUnit: '', date: getLocalDateInputValue(), location: '', sideEffects: '', notes: ''
      });
      const [solidFoodForm, setSolidFoodForm] = React.useState({
        foodName: '', date: getLocalDateInputValue(), amount: '', allergySeverity: 'none', reactions: '', notes: ''
      });
      const [medicationForm, setMedicationForm] = React.useState({
        medicineName: '',
        dose: '',
        doseUnit: 'mg',
        customDoseUnit: '',
        route: '口服',
        customRoute: ''
      });
      const [nutritionForm, setNutritionForm] = React.useState({
        nutritionName: '',
        dose: '',
        doseUnit: 'mg',
        customDoseUnit: '',
        route: '口服',
        customRoute: ''
      });
      const careLogInitialDraftRef = React.useRef(null);
      const getCareLogDraft = () => ({
        type: newLogType,
        date: newLogDate,
        time: newLogTime,
        detail: newLogDetail,
        notes: newLogNotes,
        milkType: newLogMilkType,
        customMilkType: newLogCustomMilkType,
        feedingMethod: newLogFeedingMethod,
        customFeedingMethod: newLogCustomFeedingMethod,
        amount: newLogAmount,
        temperature: newLogTemperature,
        temperatureMethod: newLogTemperatureMethod,
        customTemperatureMethod: newLogTemperatureMethodCustom,
        vaccinationForm,
        solidFoodForm,
        medicationForm,
        nutritionForm
      });
      const hasCareLogDraftChanges = () => {
        const initialDraft = careLogInitialDraftRef.current;
        if (!initialDraft) return false;
        const currentDraft = getCareLogDraft();
        if (editingLogId === null) currentDraft.type = initialDraft.type;
        return JSON.stringify(currentDraft) !== JSON.stringify(initialDraft);
      };
      React.useEffect(() => {
        careLogInitialDraftRef.current = showAddLogModal ? getCareLogDraft() : null;
      }, [showAddLogModal]);
      const [solidFoodReactionHeight, setSolidFoodReactionHeight] = React.useState(72);
      const solidFoodReactionResizeRef = React.useRef(null);
      const handleSolidFoodReactionResizeStart = event => {
        if (event.currentTarget.setPointerCapture) event.currentTarget.setPointerCapture(event.pointerId);
        solidFoodReactionResizeRef.current = {
          pointerId: event.pointerId,
          startY: event.clientY,
          startHeight: solidFoodReactionHeight
        };
      };
      const handleSolidFoodReactionResizeMove = event => {
        const resize = solidFoodReactionResizeRef.current;
        if (!resize || resize.pointerId !== event.pointerId) return;
        setSolidFoodReactionHeight(Math.max(56, Math.min(360, resize.startHeight + event.clientY - resize.startY)));
      };
      const handleSolidFoodReactionResizeEnd = event => {
        if (solidFoodReactionResizeRef.current?.pointerId === event.pointerId) {
          solidFoodReactionResizeRef.current = null;
        }
      };
      const handleSolidFoodReactionResizeKeyDown = event => {
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
        event.preventDefault();
        const heightChange = event.key === 'ArrowUp' ? -16 : 16;
        setSolidFoodReactionHeight(height => Math.max(56, Math.min(360, height + heightChange)));
      };
      const [vaccinationSideEffectsHeight, setVaccinationSideEffectsHeight] = React.useState(72);
      const vaccinationSideEffectsResizeRef = React.useRef(null);
      const handleVaccinationSideEffectsResizeStart = event => {
        if (event.currentTarget.setPointerCapture) event.currentTarget.setPointerCapture(event.pointerId);
        vaccinationSideEffectsResizeRef.current = {
          pointerId: event.pointerId,
          startY: event.clientY,
          startHeight: vaccinationSideEffectsHeight
        };
      };
      const handleVaccinationSideEffectsResizeMove = event => {
        const resize = vaccinationSideEffectsResizeRef.current;
        if (!resize || resize.pointerId !== event.pointerId) return;
        setVaccinationSideEffectsHeight(Math.max(56, Math.min(360, resize.startHeight + event.clientY - resize.startY)));
      };
      const handleVaccinationSideEffectsResizeEnd = event => {
        if (vaccinationSideEffectsResizeRef.current?.pointerId === event.pointerId) {
          vaccinationSideEffectsResizeRef.current = null;
        }
      };
      const handleVaccinationSideEffectsResizeKeyDown = event => {
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
        event.preventDefault();
        const heightChange = event.key === 'ArrowUp' ? -16 : 16;
        setVaccinationSideEffectsHeight(height => Math.max(56, Math.min(360, height + heightChange)));
      };
      const safeFoods = ['十倍粥', '南瓜泥', '地瓜泥', '胡蘿蔔泥', '蘋果泥'];
      const allergyWarningFoods = ['花生', '堅果', '蛋', '牛奶', '小麥', '魚類', '蝦蟹'];

      const todayTotalMilk = React.useMemo(() => {
        const now = new Date();
        const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        return logs
          .filter(l => l.type === 'feeding' && l.amount && String(l.date || '').slice(0, 10) === today)
          .reduce((sum, l) => sum + (parseInt(String(l.amount).replace(/[^\d.-]/g, ''), 10) || 0), 0);
      }, [logs]);

      const targetMilkNum = parseInt(babyInfo.targetDailyMilk || '0', 10);
      const milkPercent = targetMilkNum > 0 ? Math.min(100, Math.round((todayTotalMilk / targetMilkNum) * 100)) : 0;

      const rememberInputSuggestion = (value, suggestions, setSuggestions, storageKey) => {
        const normalizedValue = String(value || '').trim();
        if (!normalizedValue) return;
        const updatedSuggestions = normalizeInputSuggestions([normalizedValue, ...suggestions]);
        if (safeSetStorageItem(storageKey, JSON.stringify(updatedSuggestions))) {
          setSuggestions(updatedSuggestions);
        }
      };

      const handleAddLog = (e) => {
        e.preventDefault();
        if (newLogType === 'vaccination') {
          if (!vaccinationForm.vaccineName.trim() || !vaccinationForm.date) return;
          if (editingLogId !== null) {
            const editingLog = logs.find(log => log.id === editingLogId);
            const existingRecord = vaccinationLogs.find(record => (
              record.id === editingLog?.sourceId
              || (record.date === editingLog?.date && editingLog.detail?.includes(record.vaccineName))
            ));
            const updatedRecord = existingRecord ? {
              ...existingRecord,
              vaccineName: vaccinationForm.vaccineName.trim(),
              doseNumber: Number(vaccinationForm.doseNumber) || 1,
              dose: formatVaccinationDose(vaccinationForm),
              date: vaccinationForm.date,
              location: vaccinationForm.location.trim(),
              sideEffects: vaccinationForm.sideEffects.split(/[,，、\n]/).map(item => item.trim()).filter(Boolean),
              notes: vaccinationForm.notes.trim()
            } : null;
            const updatedVaccinationLogs = updatedRecord
              ? vaccinationLogs.map(record => record.id === updatedRecord.id ? updatedRecord : record)
              : vaccinationLogs;
            setVaccinationLogs(updatedVaccinationLogs);
            safeSetStorageItem('sun_baby_vaccination_logs_v1', JSON.stringify(updatedVaccinationLogs));
            rememberInputSuggestion(vaccinationForm.vaccineName, vaccineNameSuggestions, setVaccineNameSuggestions, VACCINE_NAME_SUGGESTIONS_STORAGE_KEY);
            rememberInputSuggestion(vaccinationForm.location, vaccinationLocationSuggestions, setVaccinationLocationSuggestions, VACCINATION_LOCATION_SUGGESTIONS_STORAGE_KEY);
            if (vaccinationForm.doseUnit === 'custom' && String(vaccinationForm.dose || '').trim()) {
              rememberInputSuggestion(vaccinationForm.customDoseUnit, customDoseUnitSuggestions, setCustomDoseUnitSuggestions, CUSTOM_DOSE_UNIT_SUGGESTIONS_STORAGE_KEY);
            }
            setLogs(prevLogs => prevLogs.map(log => (
              log.id === editingLogId
                ? {
                    ...log,
                    date: vaccinationForm.date,
                    time: newLogTime,
                    detail: `💉 ${vaccinationForm.vaccineName.trim()}（第 ${Number(vaccinationForm.doseNumber) || 1} 劑）`,
                    amount: null,
                    notes: vaccinationForm.notes.trim()
                  }
                : log
            )));
            showToast('💾 已儲存疫苗接種紀錄修改！');
            setShowAddLogModal(false);
            setEditingLogId(null);
            return;
          }
          if (!ensureStorageCapacityForNewData()) return;
          const vaccinationRecord = {
            id: String(Date.now()),
            vaccineName: vaccinationForm.vaccineName.trim(),
            doseNumber: Number(vaccinationForm.doseNumber) || 1,
            dose: formatVaccinationDose(vaccinationForm),
            date: vaccinationForm.date,
            location: vaccinationForm.location.trim(),
            sideEffects: vaccinationForm.sideEffects.split(/[,，、\n]/).map(item => item.trim()).filter(Boolean),
            notes: vaccinationForm.notes.trim()
          };
          setVaccinationLogs(prevLogs => [vaccinationRecord, ...prevLogs]);
          safeSetStorageItem('sun_baby_vaccination_logs_v1', JSON.stringify([vaccinationRecord, ...vaccinationLogs]));
          rememberInputSuggestion(vaccinationRecord.vaccineName, vaccineNameSuggestions, setVaccineNameSuggestions, VACCINE_NAME_SUGGESTIONS_STORAGE_KEY);
          rememberInputSuggestion(vaccinationRecord.location, vaccinationLocationSuggestions, setVaccinationLocationSuggestions, VACCINATION_LOCATION_SUGGESTIONS_STORAGE_KEY);
          if (vaccinationForm.doseUnit === 'custom' && String(vaccinationForm.dose || '').trim()) {
            rememberInputSuggestion(vaccinationForm.customDoseUnit, customDoseUnitSuggestions, setCustomDoseUnitSuggestions, CUSTOM_DOSE_UNIT_SUGGESTIONS_STORAGE_KEY);
          }
          setLogs(prevLogs => [{
            id: `${Date.now()}-vaccination`,
            date: vaccinationForm.date,
            type: 'vaccination',
            sourceId: vaccinationRecord.id,
            time: newLogTime,
            detail: `💉 ${vaccinationRecord.vaccineName}（第 ${vaccinationRecord.doseNumber} 劑）`,
            amount: null,
            notes: vaccinationRecord.notes,
          }, ...prevLogs]);
          showToast('💉 已新增疫苗接種紀錄！');
          setShowAddLogModal(false);
          return;
        }
        if (newLogType === 'solidFood') {
          if (!solidFoodForm.foodName.trim() || !solidFoodForm.date) return;
          if (editingLogId !== null) {
            const editingLog = logs.find(log => log.id === editingLogId);
            const existingRecord = solidFoodLogs.find(record => (
              record.id === editingLog?.sourceId
              || (record.date === editingLog?.date && editingLog.detail?.includes(record.foodName))
            ));
            const updatedRecord = existingRecord ? {
              ...existingRecord,
              foodName: solidFoodForm.foodName.trim(),
              date: solidFoodForm.date,
              amount: Number(solidFoodForm.amount) || 0,
              allergySeverity: solidFoodForm.allergySeverity,
              reactions: solidFoodForm.reactions.split(/[,，、\n]/).map(item => item.trim()).filter(Boolean),
              notes: solidFoodForm.notes.trim()
            } : null;
            const updatedSolidFoodLogs = updatedRecord
              ? solidFoodLogs.map(record => record.id === updatedRecord.id ? updatedRecord : record)
              : solidFoodLogs;
            setSolidFoodLogs(updatedSolidFoodLogs);
            safeSetStorageItem('sun_baby_solid_food_logs_v1', JSON.stringify(updatedSolidFoodLogs));
            rememberInputSuggestion(solidFoodForm.foodName, foodNameSuggestions, setFoodNameSuggestions, FOOD_NAME_SUGGESTIONS_STORAGE_KEY);
            setLogs(prevLogs => prevLogs.map(log => (
              log.id === editingLogId
                ? {
                    ...log,
                    date: solidFoodForm.date,
                    time: newLogTime,
                    detail: `🥣 ${solidFoodForm.foodName.trim()}`,
                    amount: solidFoodForm.amount ? `${Number(solidFoodForm.amount) || 0}ml/湯匙` : null,
                    notes: solidFoodForm.notes.trim()
                  }
                : log
            )));
            showToast('💾 已儲存副食品試吃紀錄修改！');
            setShowAddLogModal(false);
            setEditingLogId(null);
            return;
          }
          if (!ensureStorageCapacityForNewData()) return;
          const solidFoodRecord = {
            id: String(Date.now()),
            foodName: solidFoodForm.foodName.trim(),
            date: solidFoodForm.date,
            amount: Number(solidFoodForm.amount) || 0,
            allergySeverity: solidFoodForm.allergySeverity,
            reactions: solidFoodForm.reactions.split(/[,，、\n]/).map(item => item.trim()).filter(Boolean),
            notes: solidFoodForm.notes.trim()
          };
          setSolidFoodLogs(prevLogs => [solidFoodRecord, ...prevLogs]);
          safeSetStorageItem('sun_baby_solid_food_logs_v1', JSON.stringify([solidFoodRecord, ...solidFoodLogs]));
          rememberInputSuggestion(solidFoodRecord.foodName, foodNameSuggestions, setFoodNameSuggestions, FOOD_NAME_SUGGESTIONS_STORAGE_KEY);
          setLogs(prevLogs => [{
            id: `${Date.now()}-solid-food`,
            type: 'solidFood',
            sourceId: solidFoodRecord.id,
            time: newLogTime,
            date: solidFoodForm.date,
            detail: `🥣 ${solidFoodRecord.foodName}`,
            amount: solidFoodRecord.amount ? `${solidFoodRecord.amount}ml/湯匙` : null,
            notes: solidFoodRecord.notes,
          }, ...prevLogs]);
          showToast('🥣 已新增副食品試吃紀錄！');
          setShowAddLogModal(false);
          return;
        }

        if (newLogType === 'medication') {
          const medicineName = medicationForm.medicineName.trim();
          const dose = medicationForm.dose.trim();
          const doseUnit = medicationForm.doseUnit === 'custom'
            ? medicationForm.customDoseUnit.trim()
            : medicationForm.doseUnit;
          const route = medicationForm.route === '自訂'
            ? medicationForm.customRoute.trim()
            : medicationForm.route;
          if (!medicineName || !dose || !doseUnit || !route) {
            showToast('⚠️ 請填寫藥名、劑量、單位與用藥方式。');
            return;
          }
          if (!Number.isFinite(Number(dose)) || Number(dose) <= 0) {
            showToast('⚠️ 請輸入有效的劑量。');
            return;
          }
          const formattedDose = `${dose} ${doseUnit}`;
          const medicationMetadata = {
            medicineName,
            medicationDose: dose,
            medicationUnit: doseUnit,
            medicationRoute: route
          };
          if (editingLogId !== null) {
            setLogs(prevLogs => prevLogs.map(log => (
              log.id === editingLogId
                ? {
                    ...log,
                    date: newLogDate,
                    time: newLogTime,
                    type: 'medication',
                    detail: medicineName,
                    amount: formattedDose,
                    notes: newLogNotes.trim(),
                    ...medicationMetadata
                  }
                : log
            )));
            showToast('💾 已儲存用藥紀錄修改！');
          } else {
            if (!ensureStorageCapacityForNewData()) return;
            setLogs(prevLogs => [{
              id: Date.now(),
              date: newLogDate,
              time: newLogTime,
              type: 'medication',
              detail: medicineName,
              amount: formattedDose,
              notes: newLogNotes.trim(),
              ...medicationMetadata
            }, ...prevLogs]);
            showToast('💊 已新增用藥紀錄！');
          }
          setShowAddLogModal(false);
          setEditingLogId(null);
          return;
        }

        if (newLogType === 'nutrition') {
          const nutritionName = nutritionForm.nutritionName.trim();
          const dose = nutritionForm.dose.trim();
          const doseUnit = nutritionForm.doseUnit === 'custom'
            ? nutritionForm.customDoseUnit.trim()
            : nutritionForm.doseUnit;
          const route = nutritionForm.route === '自訂'
            ? nutritionForm.customRoute.trim()
            : nutritionForm.route;
          if (!nutritionName || !dose || !doseUnit || !route) {
            showToast('⚠️ 請填寫營養品名稱、劑量、單位與使用方式。');
            return;
          }
          if (!Number.isFinite(Number(dose)) || Number(dose) <= 0) {
            showToast('⚠️ 請輸入有效的劑量。');
            return;
          }
          const formattedDose = `${dose} ${doseUnit}`;
          const nutritionMetadata = {
            nutritionName,
            nutritionDose: dose,
            nutritionUnit: doseUnit,
            nutritionRoute: route
          };
          if (editingLogId !== null) {
            setLogs(prevLogs => prevLogs.map(log => (
              log.id === editingLogId
                ? {
                    ...log,
                    date: newLogDate,
                    time: newLogTime,
                    type: 'nutrition',
                    detail: nutritionName,
                    amount: formattedDose,
                    notes: newLogNotes.trim(),
                    ...nutritionMetadata
                  }
                : log
            )));
            showToast('💾 已儲存營養品紀錄修改！');
          } else {
            if (!ensureStorageCapacityForNewData()) return;
            setLogs(prevLogs => [{
              id: Date.now(),
              date: newLogDate,
              time: newLogTime,
              type: 'nutrition',
              detail: nutritionName,
              amount: formattedDose,
              notes: newLogNotes.trim(),
              ...nutritionMetadata
            }, ...prevLogs]);
            showToast('🧴 已新增營養品紀錄！');
          }
          setShowAddLogModal(false);
          setEditingLogId(null);
          return;
        }

        if (newLogType === 'feeding') {
          if (newLogMilkType === '自訂' && !newLogCustomMilkType.trim()) {
            showToast('⚠️ 請輸入自訂奶水種類。');
            return;
          }
          if (newLogFeedingMethod === '自訂' && !newLogCustomFeedingMethod.trim()) {
            showToast('⚠️ 請輸入自訂餵養方式。');
            return;
          }
        }

        const customDetail = newLogDetail.trim();
        const milkType = newLogMilkType === '自訂' ? newLogCustomMilkType.trim() : newLogMilkType;
        const feedingMethod = newLogFeedingMethod === '自訂' ? newLogCustomFeedingMethod.trim() : newLogFeedingMethod;
        const feedingTags = [feedingMethod, milkType].filter(Boolean).join(
          newLogMilkType === '自訂' || newLogFeedingMethod === '自訂' ? '、' : ''
        );
        const detail = newLogType === 'feeding'
          ? [feedingTags, customDetail].filter(Boolean).join(' ')
          : customDetail;
        const feedingAmountInput = e.currentTarget.querySelector('input[name="feedingAmount"]');
        const normalizedAmount = String(feedingAmountInput?.value ?? newLogAmount ?? '').trim();
        const amount = newLogType === 'feeding' && normalizedAmount !== '' ? `${normalizedAmount}ml` : null;
        const temperatureInput = e.currentTarget.querySelector('input[name="temperatureC"]');
        const normalizedTemperature = String(temperatureInput?.value ?? newLogTemperature ?? '').trim();
        if (newLogType === 'temperature'
          && (!normalizedTemperature || !Number.isFinite(Number(normalizedTemperature)) || Number(normalizedTemperature) < 0)) {
          showToast('⚠️ 請輸入有效的體溫數值。');
          return;
        }
        if (newLogType === 'temperature'
          && newLogTemperatureMethod === 'custom'
          && !newLogTemperatureMethodCustom.trim()) {
          showToast('⚠️ 請輸入自訂測量方式。');
          return;
        }
        const temperatureMetadata = newLogType === 'temperature'
          ? {
              temperatureC: normalizedTemperature,
              ...(newLogTemperatureMethod ? { temperatureMethod: newLogTemperatureMethod } : {}),
              ...(newLogTemperatureMethod === 'custom'
                ? { temperatureMethodCustom: newLogTemperatureMethodCustom.trim() }
                : {})
            }
          : {};
        const feedingMetadata = newLogType === 'feeding'
          ? { milkType, feedingMethod, feedingDetail: customDetail }
          : { milkType: '', feedingMethod: '', feedingDetail: '' };

        if (editingLogId !== null) {
          const updatedLogs = logs.map(log => {
            if (log.id !== editingLogId) return log;
            const updatedLog = {
              ...log,
              date: newLogDate,
              time: newLogTime,
              type: newLogType,
              detail,
              amount,
              notes: newLogNotes.trim(),
              ...feedingMetadata
            };
            delete updatedLog.temperatureC;
            delete updatedLog.temperatureMethod;
            delete updatedLog.temperatureMethodCustom;
            delete updatedLog.medicineName;
            delete updatedLog.medicationDose;
            delete updatedLog.medicationUnit;
            delete updatedLog.medicationRoute;
            delete updatedLog.nutritionName;
            delete updatedLog.nutritionDose;
            delete updatedLog.nutritionUnit;
            delete updatedLog.nutritionRoute;
            Object.assign(updatedLog, temperatureMetadata);
            return updatedLog;
          });
          if (!safeSetStorageItem('sun_baby_logs_v1', JSON.stringify(updatedLogs))) return;
          setLogs(updatedLogs);
          if (newLogType === 'feeding') {
            if (newLogMilkType === '自訂') {
              rememberInputSuggestion(newLogCustomMilkType, customMilkTypeSuggestions, setCustomMilkTypeSuggestions, CUSTOM_MILK_TYPE_SUGGESTIONS_STORAGE_KEY);
            }
            if (newLogFeedingMethod === '自訂') {
              rememberInputSuggestion(newLogCustomFeedingMethod, customFeedingMethodSuggestions, setCustomFeedingMethodSuggestions, CUSTOM_FEEDING_METHOD_SUGGESTIONS_STORAGE_KEY);
            }
          }
          if (newLogType === 'temperature' && newLogTemperatureMethod === 'custom') {
            rememberInputSuggestion(newLogTemperatureMethodCustom, customTemperatureMethodSuggestions, setCustomTemperatureMethodSuggestions, CUSTOM_TEMPERATURE_METHOD_SUGGESTIONS_STORAGE_KEY);
          }
          showToast('💾 已儲存照護紀錄修改！');
        } else {
          if (!ensureStorageCapacityForNewData()) return;
          setLogs(prevLogs => [{
            id: Date.now(),
            date: newLogDate,
            type: newLogType,
            time: newLogTime,
            detail,
            amount,
            notes: newLogNotes.trim(),
            ...feedingMetadata,
            ...temperatureMetadata
          }, ...prevLogs]);
          if (newLogType === 'feeding') {
            if (newLogMilkType === '自訂') {
              rememberInputSuggestion(newLogCustomMilkType, customMilkTypeSuggestions, setCustomMilkTypeSuggestions, CUSTOM_MILK_TYPE_SUGGESTIONS_STORAGE_KEY);
            }
            if (newLogFeedingMethod === '自訂') {
              rememberInputSuggestion(newLogCustomFeedingMethod, customFeedingMethodSuggestions, setCustomFeedingMethodSuggestions, CUSTOM_FEEDING_METHOD_SUGGESTIONS_STORAGE_KEY);
            }
          }
          if (newLogType === 'temperature' && newLogTemperatureMethod === 'custom') {
            rememberInputSuggestion(newLogTemperatureMethodCustom, customTemperatureMethodSuggestions, setCustomTemperatureMethodSuggestions, CUSTOM_TEMPERATURE_METHOD_SUGGESTIONS_STORAGE_KEY);
          }
          showToast(newLogType === 'bathing' ? '🛁 已新增洗澡紀錄！' : '🍼 已新增照護紀錄！');
        }

        setShowAddLogModal(false);
        setEditingLogId(null);
        setNewLogDetail('');
        setNewLogNotes('');
        setNewLogMilkType('');
        setNewLogCustomMilkType('');
        setNewLogFeedingMethod('');
        setNewLogCustomFeedingMethod('');
        setNewLogAmount('');
        setNewLogTemperature('');
        setNewLogTemperatureMethod('');
        setNewLogTemperatureMethodCustom('');
      };

      const handleClearInputSuggestions = () => {
        requestDataManagementConfirmation(
          '⚠️ 此操作會清除所有已記住的輸入建議，但不會刪除任何既有紀錄。確定要繼續嗎？',
          () => {
            if (!safeSetStorageItem(VACCINE_NAME_SUGGESTIONS_STORAGE_KEY, '[]')
              || !safeSetStorageItem(FOOD_NAME_SUGGESTIONS_STORAGE_KEY, '[]')
              || !safeSetStorageItem(CARE_CALENDAR_NAME_SUGGESTIONS_STORAGE_KEY, '[]')
              || !safeSetStorageItem(CARE_REMINDER_TITLE_SUGGESTIONS_STORAGE_KEY, '[]')
              || !safeSetStorageItem(CUSTOM_MILK_TYPE_SUGGESTIONS_STORAGE_KEY, '[]')
              || !safeSetStorageItem(CUSTOM_FEEDING_METHOD_SUGGESTIONS_STORAGE_KEY, '[]')
              || !safeSetStorageItem(CUSTOM_TEMPERATURE_METHOD_SUGGESTIONS_STORAGE_KEY, '[]')
              || !safeSetStorageItem(VACCINATION_LOCATION_SUGGESTIONS_STORAGE_KEY, '[]')
              || !safeSetStorageItem(CUSTOM_DOSE_UNIT_SUGGESTIONS_STORAGE_KEY, '[]')
              || !safeSetStorageItem(NOTE_TITLE_SUGGESTIONS_STORAGE_KEY, '[]')
              || !safeSetStorageItem(NOTE_CATEGORY_SUGGESTIONS_STORAGE_KEY, '[]')) return;
            setVaccineNameSuggestions([]);
            setFoodNameSuggestions([]);
            setCareCalendarNameSuggestions([]);
            setCareReminderTitleSuggestions([]);
            setCustomMilkTypeSuggestions([]);
            setCustomFeedingMethodSuggestions([]);
            setCustomTemperatureMethodSuggestions([]);
            setVaccinationLocationSuggestions([]);
            setCustomDoseUnitSuggestions([]);
            setNoteTitleSuggestions([]);
            setNoteCategorySuggestions([]);
            showToast('🗑️ 已清除所有輸入建議，既有紀錄未受影響。');
          }
        );
      };

      const handleAddCareReminder = (e) => {
        e.preventDefault();
        const title = reminderTitle.trim() || '照護提醒';
        const dueAt = new Date(reminderDateTime);
        const intervalValue = Number(repeatIntervalValue);
        const intervalMax = repeatIntervalUnit === 'hours' ? 24 : 1440;
        if (
          !reminderDateTime
          || Number.isNaN(dueAt.getTime())
          || (repeatReminder && (!Number.isInteger(intervalValue) || intervalValue < 1 || intervalValue > intervalMax))
        ) {
          showToast('⚠️ 請填寫有效的提醒時間與重複間隔。');
          return;
        }
        const repeatIntervalMinutes = repeatReminder
          ? intervalValue * (repeatIntervalUnit === 'hours' ? 60 : 1)
          : null;
        if (editingReminderId !== null) {
          rememberInputSuggestion(reminderTitle, careReminderTitleSuggestions, setCareReminderTitleSuggestions, CARE_REMINDER_TITLE_SUGGESTIONS_STORAGE_KEY);
          setCareReminders(prevReminders => prevReminders.map(reminder => (
            reminder.id === editingReminderId
              ? { ...reminder, title, dueAt: dueAt.toISOString(), repeatIntervalMinutes, nextRepeatToastAt: null }
              : reminder
          )));
          notifiedReminderIdsRef.current.delete(editingReminderId);
          repeatedReminderToastTimesRef.current.delete(editingReminderId);
          setReminderNow(Date.now());
          resetCareReminderFormDraft();
          showToast(repeatIntervalMinutes === null
            ? '✅ 已更新照護提醒！'
            : `✅ 已更新照護提醒！下一次提醒時間：${formatReminderDateTimeInput(dueAt).replace('T', ' ')}`);
          return;
        }
        if (!ensureStorageCapacityForNewData()) return;
        rememberInputSuggestion(reminderTitle, careReminderTitleSuggestions, setCareReminderTitleSuggestions, CARE_REMINDER_TITLE_SUGGESTIONS_STORAGE_KEY);
        setCareReminders(prevReminders => [{
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          title,
          dueAt: dueAt.toISOString(),
          repeatIntervalMinutes,
          nextRepeatToastAt: null
        }, ...prevReminders]);
        setReminderNow(Date.now());
        resetCareReminderFormDraft();
        showToast(repeatIntervalMinutes === null
          ? '✅ 已新增照護提醒！'
          : `✅ 已新增照護提醒！下一次提醒時間：${formatReminderDateTimeInput(dueAt).replace('T', ' ')}`);
      };

      const handleEditCareReminder = reminder => {
        const dueAt = new Date(reminder.dueAt);
        if (Number.isNaN(dueAt.getTime())) {
          showToast('⚠️ 提醒時間格式不正確，無法編輯。');
          return;
        }
        const startEditing = () => {
          setIsReminderFormDraftDirty(true);
          setHasUnsavedReminderFormChanges(false);
          setEditingReminderId(reminder.id);
          setReminderTitle(reminder.title);
          setReminderDateTime(formatReminderDateTimeInput(dueAt));
          const interval = reminder.repeatIntervalMinutes;
          const isRepeating = Number.isInteger(interval) && interval >= 1 && interval <= 1440;
          setRepeatReminder(isRepeating);
          setRepeatIntervalUnit(isRepeating && interval % 60 === 0 ? 'hours' : 'minutes');
          setRepeatIntervalValue(isRepeating && interval % 60 === 0 ? String(interval / 60) : String(interval || 1));
          setShowReminderForm(true);
        };
        if (hasUnsavedReminderFormChanges) {
          requestUnsavedChangeConfirmation(() => {
            resetCareReminderFormDraft();
            startEditing();
          }, '放棄後會清除這次尚未儲存的照護提醒，已儲存的提醒不受影響。要繼續編輯嗎？');
          return;
        }
        startEditing();
      };

      const handleDeleteCareReminder = reminder => {
        requestCareDeleteConfirmation(
          '照護提醒',
          `確定要刪除「${reminder.title || '照護提醒'}」提醒嗎？`,
          () => {
            setCareReminders(prevReminders => prevReminders.filter(item => item.id !== reminder.id));
            notifiedReminderIdsRef.current.delete(reminder.id);
            repeatedReminderToastTimesRef.current.delete(reminder.id);
            showToast('🗑️ 已刪除照護提醒。');
          }
        );
      };

      const handleCompleteCareReminder = reminder => {
        const interval = getCareReminderRepeatInterval(reminder);
        if (interval !== null) {
          const nextDueAt = new Date(Date.now() + interval * 60 * 1000);
          setCareReminders(prevReminders => prevReminders.map(item => (
            item.id === reminder.id ? { ...item, dueAt: nextDueAt.toISOString(), nextRepeatToastAt: null } : item
          )));
          notifiedReminderIdsRef.current.delete(reminder.id);
          repeatedReminderToastTimesRef.current.delete(reminder.id);
          setReminderNow(Date.now());
          showToast(`🔁 已完成本次提醒，將於 ${formatReminderDateTimeInput(nextDueAt).replace('T', ' ')} 再提醒。`);
          return;
        }
        setCareReminders(prevReminders => prevReminders.filter(item => item.id !== reminder.id));
        notifiedReminderIdsRef.current.delete(reminder.id);
        repeatedReminderToastTimesRef.current.delete(reminder.id);
      };

      const createCalendarEventDraft = (date = getLocalDateInputValue()) => ({
        title: '',
        date,
        time: '',
        category: 'appointment',
        notes: ''
      });
      const resetCalendarEventDraft = () => {
        setShowCalendarEventForm(false);
        setEditingCalendarEventId(null);
        setCalendarEventDraft(createCalendarEventDraft(selectedCalendarDate));
        setHasUnsavedCalendarEventChanges(false);
      };
      const openCalendarEventForm = () => {
        const startNewEvent = () => {
          setEditingCalendarEventId(null);
          setCalendarEventDraft(createCalendarEventDraft(selectedCalendarDate));
          setHasUnsavedCalendarEventChanges(false);
          setShowCalendarEventForm(true);
        };
        if (hasUnsavedCalendarEventChanges) {
          requestUnsavedChangeConfirmation(
            startNewEvent,
            '放棄後會清除這次尚未儲存的行事曆安排，已儲存的安排不受影響。要新增另一項安排嗎？'
          );
          return;
        }
        startNewEvent();
      };
      const handleEditCalendarEvent = calendarEvent => {
        const startEditing = () => {
          setEditingCalendarEventId(calendarEvent.id);
          setCalendarEventDraft({
            title: calendarEvent.title,
            date: calendarEvent.date,
            time: calendarEvent.time,
            category: calendarEvent.category,
            notes: calendarEvent.notes
          });
          setHasUnsavedCalendarEventChanges(false);
          setShowCalendarEventForm(true);
        };
        if (hasUnsavedCalendarEventChanges) {
          requestUnsavedChangeConfirmation(
            startEditing,
            '放棄後會清除這次尚未儲存的行事曆安排，已儲存的安排不受影響。要繼續編輯嗎？'
          );
          return;
        }
        startEditing();
      };
      const handleRequestCloseCalendarEventForm = () => {
        if (hasUnsavedCalendarEventChanges) {
          requestUnsavedChangeConfirmation(
            resetCalendarEventDraft,
            '放棄後會清除這次尚未儲存的行事曆安排，已儲存的安排不受影響。要繼續編輯嗎？'
          );
          return;
        }
        resetCalendarEventDraft();
      };
      const updateCalendarEventDraft = (field, value) => {
        setCalendarEventDraft(previous => ({ ...previous, [field]: value }));
        setHasUnsavedCalendarEventChanges(true);
      };
      const handleAddCalendarEvent = event => {
        event.preventDefault();
        const newEvent = {
          ...calendarEventDraft,
          id: editingCalendarEventId || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          title: calendarEventDraft.title.trim(),
          notes: calendarEventDraft.notes.trim()
        };
        if (!isValidCareCalendarEvent(newEvent)) {
          showToast('⚠️ 請填寫有效的安排名稱、日期與時間。');
          return;
        }
        if (editingCalendarEventId === null && !ensureStorageCapacityForNewData()) return;
        rememberInputSuggestion(
          newEvent.title,
          careCalendarNameSuggestions,
          setCareCalendarNameSuggestions,
          CARE_CALENDAR_NAME_SUGGESTIONS_STORAGE_KEY
        );
        if (editingCalendarEventId !== null) {
          setCareCalendarEvents(previous => previous.map(item => (
            item.id === editingCalendarEventId ? newEvent : item
          )));
        } else {
          setCareCalendarEvents(previous => [newEvent, ...previous]);
        }
        setSelectedCalendarDate(newEvent.date);
        const eventDate = new Date(`${newEvent.date}T00:00:00`);
        setCalendarMonth(new Date(eventDate.getFullYear(), eventDate.getMonth(), 1));
        resetCalendarEventDraft();
        showToast(editingCalendarEventId === null ? '✅ 已新增照護行事曆安排。' : '✅ 已更新照護行事曆安排。');
      };
      const handleDeleteCalendarEvent = calendarEvent => {
        requestCareDeleteConfirmation(
          '照護行事曆近期安排',
          `確定要刪除「${calendarEvent.title}」這項照護行事曆安排嗎？`,
          () => {
            setCareCalendarEvents(previous => previous.filter(item => item.id !== calendarEvent.id));
            if (editingCalendarEventId === calendarEvent.id) resetCalendarEventDraft();
            showToast('🗑️ 已刪除行事曆安排。');
          }
        );
      };
      const formatCalendarDateValue = date => (
        `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      );
      const careCalendarItems = [
        ...careCalendarEvents.map(calendarEvent => ({
          ...calendarEvent,
          itemId: `event:${calendarEvent.id}`,
          itemType: 'event',
          typeLabel: CARE_CALENDAR_EVENT_TYPES[calendarEvent.category]
        })),
        ...careReminders.map(reminder => {
          const dueAt = new Date(reminder.dueAt);
          const dateTime = formatReminderDateTimeInput(dueAt);
          return {
            id: reminder.id,
            itemId: `reminder:${reminder.id}`,
            itemType: 'reminder',
            title: reminder.title || '照護提醒',
            date: dateTime.slice(0, 10),
            time: dateTime.slice(11, 16),
            typeLabel: '照護提醒',
            repeatIntervalMinutes: getCareReminderRepeatInterval(reminder)
          };
        })
      ];
      const upcomingCareCalendarItems = careCalendarItems
        .filter(item => item.date >= getLocalDateInputValue())
        .sort((first, second) => `${first.date} ${first.time}`.localeCompare(`${second.date} ${second.time}`));
      const selectedCareCalendarItems = careCalendarItems
        .filter(item => item.date === selectedCalendarDate)
        .sort((first, second) => first.time.localeCompare(second.time));
      const calendarMonthDays = (() => {
        const firstDay = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
        const gridStart = new Date(firstDay.getFullYear(), firstDay.getMonth(), 1 - firstDay.getDay());
        return Array.from({ length: 42 }, (_, index) => {
          const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index);
          return {
            date,
            value: formatCalendarDateValue(date),
            isCurrentMonth: date.getMonth() === calendarMonth.getMonth()
          };
        });
      })();
      const handleSelectCalendarDate = dateValue => {
        setSelectedCalendarDate(dateValue);
        const date = new Date(`${dateValue}T00:00:00`);
        setCalendarMonth(new Date(date.getFullYear(), date.getMonth(), 1));
        setCareCalendarDisplay('month');
      };
      const handleChangeCalendarMonth = offset => {
        const nextMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + offset, 1);
        setCalendarMonth(nextMonth);
        setSelectedCalendarDate(formatCalendarDateValue(nextMonth));
      };

      const handleStartEditLog = (log) => {
        setEditingLogId(log.id);
        setNewLogDate(log.date || getLocalDateInputValue());
        setNewLogTime(format24HourTime(log.time) || getLocalTimeInputValue());
        setNewLogNotes(log.notes || '');
        setNewLogType(log.type);
        const logDetail = log.detail || '';
        if (log.type === 'feeding') {
          if (Object.prototype.hasOwnProperty.call(log, 'milkType')
            || Object.prototype.hasOwnProperty.call(log, 'feedingMethod')) {
            const knownMilkTypes = ['母乳', '配方奶', '混合'];
            const knownFeedingMethods = ['瓶餵', '親餵'];
            const milkType = log.milkType || '';
            const feedingMethod = log.feedingMethod || '';
            setNewLogMilkType(milkType ? (knownMilkTypes.includes(milkType) ? milkType : '自訂') : '');
            setNewLogCustomMilkType(milkType && !knownMilkTypes.includes(milkType) ? milkType : '');
            setNewLogFeedingMethod(feedingMethod ? (knownFeedingMethods.includes(feedingMethod) ? feedingMethod : '自訂') : '');
            setNewLogCustomFeedingMethod(feedingMethod && !knownFeedingMethods.includes(feedingMethod) ? feedingMethod : '');
            setNewLogDetail(log.feedingDetail || '');
          } else {
            const bracketMatch = logDetail.match(/^\[([^\]]+)\](?:\s*(.*))?$/);
            const tagOptions = [
              { text: '瓶餵母乳', milkType: '母乳', feedingMethod: '瓶餵' },
              { text: '瓶餵配方奶', milkType: '配方奶', feedingMethod: '瓶餵' },
              { text: '瓶餵混合', milkType: '混合', feedingMethod: '瓶餵' },
              { text: '親餵母乳', milkType: '母乳', feedingMethod: '親餵' },
              { text: '親餵配方奶', milkType: '配方奶', feedingMethod: '親餵' },
              { text: '親餵混合', milkType: '混合', feedingMethod: '親餵' },
              { text: '母乳', milkType: '母乳', feedingMethod: '' },
              { text: '配方奶', milkType: '配方奶', feedingMethod: '' },
              { text: '混合', milkType: '混合', feedingMethod: '' },
              { text: '瓶餵', milkType: '', feedingMethod: '瓶餵' },
              { text: '親餵', milkType: '', feedingMethod: '親餵' },
            ];
            const tagSource = bracketMatch?.[1] || logDetail;
            const legacyDefault = logDetail === '瓶餵母乳/配方奶';
            const matchedTag = tagOptions.find(option => tagSource.startsWith(option.text));
            setNewLogMilkType(matchedTag?.milkType || '');
            setNewLogFeedingMethod(matchedTag?.feedingMethod || '');
            const customDetail = bracketMatch
              ? (bracketMatch[2] || '')
              : matchedTag
                ? logDetail.slice(matchedTag.text.length).trim()
                : logDetail;
            setNewLogDetail(legacyDefault ? '' : customDetail);
            setNewLogCustomMilkType('');
            setNewLogCustomFeedingMethod('');
          }
        } else {
          setNewLogDetail(logDetail);
          setNewLogMilkType('');
          setNewLogCustomMilkType('');
          setNewLogFeedingMethod('');
          setNewLogCustomFeedingMethod('');
        }
        setNewLogAmount(log.amount ? String(log.amount).replace(/ml$/i, '') : '');
        setNewLogTemperature(log.type === 'temperature' ? String(log.temperatureC ?? '') : '');
        setNewLogTemperatureMethod(log.type === 'temperature' ? String(log.temperatureMethod || '') : '');
        setNewLogTemperatureMethodCustom(log.type === 'temperature' ? String(log.temperatureMethodCustom || '') : '');
        if (log.type === 'medication') {
          const knownDoseUnits = ['mg', 'ml', 'mcg', 'IU', '滴'];
          const knownRoutes = ['口服', '滴劑', '外用', '吸入'];
          const doseUnit = String(log.medicationUnit || '');
          const route = String(log.medicationRoute || '');
          setMedicationForm({
            medicineName: String(log.medicineName || log.detail || ''),
            dose: String(log.medicationDose || ''),
            doseUnit: knownDoseUnits.includes(doseUnit) ? doseUnit : 'custom',
            customDoseUnit: knownDoseUnits.includes(doseUnit) ? '' : doseUnit,
            route: knownRoutes.includes(route) ? route : '自訂',
            customRoute: knownRoutes.includes(route) ? '' : route
          });
        } else {
          setMedicationForm({ medicineName: '', dose: '', doseUnit: 'mg', customDoseUnit: '', route: '口服', customRoute: '' });
          setNutritionForm({ nutritionName: '', dose: '', doseUnit: 'mg', customDoseUnit: '', route: '口服', customRoute: '' });
        }
        if (log.type === 'nutrition') {
          const knownDoseUnits = ['mg', 'ml', 'mcg', 'IU', '滴'];
          const knownRoutes = ['口服', '滴劑', '外用', '吸入'];
          const doseUnit = String(log.nutritionUnit || '');
          const route = String(log.nutritionRoute || '');
          setNutritionForm({
            nutritionName: String(log.nutritionName || log.detail || ''),
            dose: String(log.nutritionDose || ''),
            doseUnit: knownDoseUnits.includes(doseUnit) ? doseUnit : 'custom',
            customDoseUnit: knownDoseUnits.includes(doseUnit) ? '' : doseUnit,
            route: knownRoutes.includes(route) ? route : '自訂',
            customRoute: knownRoutes.includes(route) ? '' : route
          });
        } else {
          setNutritionForm({ nutritionName: '', dose: '', doseUnit: 'mg', customDoseUnit: '', route: '口服', customRoute: '' });
        }
        if (log.type === 'vaccination') {
          const record = vaccinationLogs.find(item => (
            item.id === log.sourceId
            || (item.date === log.date && log.detail?.includes(item.vaccineName))
          ));
          if (record) {
            setVaccinationForm({
              vaccineName: record.vaccineName,
              doseNumber: record.doseNumber || 1,
              ...parseVaccinationDose(record.dose),
              date: record.date || getLocalDateInputValue(),
              location: record.location || '',
              sideEffects: Array.isArray(record.sideEffects) ? record.sideEffects.join('、') : (record.sideEffects || ''),
              notes: record.notes || ''
            });
          }
        }
        if (log.type === 'solidFood') {
          const record = solidFoodLogs.find(item => (
            item.id === log.sourceId
            || (item.date === log.date && log.detail?.includes(item.foodName))
          ));
          if (record) {
            setSolidFoodForm({
              foodName: record.foodName,
              date: record.date || getLocalDateInputValue(),
              amount: record.amount ?? '',
              allergySeverity: record.allergySeverity || 'none',
              reactions: Array.isArray(record.reactions) ? record.reactions.join('、') : (record.reactions || ''),
              notes: record.notes || ''
            });
          }
        }
        setShowAddLogModal(true);
      };

      const handleCancelEditLog = () => {
        setShowAddLogModal(false);
        setEditingLogId(null);
        setNewLogType('feeding');
        setNewLogDate(getLocalDateInputValue());
        setNewLogTime(getLocalTimeInputValue());
        setNewLogDetail('');
        setNewLogNotes('');
        setNewLogMilkType('');
        setNewLogCustomMilkType('');
        setNewLogFeedingMethod('');
        setNewLogCustomFeedingMethod('');
        setNewLogAmount('');
        setNewLogTemperature('');
        setNewLogTemperatureMethod('');
        setNewLogTemperatureMethodCustom('');
        setVaccinationForm({ vaccineName: '', doseNumber: 1, dose: '', doseUnit: 'ml', customDoseUnit: '', date: getLocalDateInputValue(), location: '', sideEffects: '', notes: '' });
        setSolidFoodForm({ foodName: '', date: getLocalDateInputValue(), amount: '', allergySeverity: 'none', reactions: '', notes: '' });
        setMedicationForm({ medicineName: '', dose: '', doseUnit: 'mg', customDoseUnit: '', route: '口服', customRoute: '' });
        setNutritionForm({ nutritionName: '', dose: '', doseUnit: 'mg', customDoseUnit: '', route: '口服', customRoute: '' });
      };

      const handleRequestCancelEditLog = () => {
        if (hasCareLogDraftChanges()) {
          requestUnsavedChangeConfirmation(
            handleCancelEditLog,
            '放棄後會清除這次尚未儲存的照護紀錄，已儲存的紀錄不受影響。要繼續編輯嗎？'
          );
          return;
        }
        handleCancelEditLog();
      };

      const handleSaveVaccinationLog = (e) => {
        e.preventDefault();
        if (!vaccinationForm.vaccineName.trim() || !vaccinationForm.date) return;
        if (!ensureStorageCapacityForNewData()) return;
        const record = {
          id: String(Date.now()),
          vaccineName: vaccinationForm.vaccineName.trim(),
          doseNumber: Number(vaccinationForm.doseNumber) || 1,
          dose: formatVaccinationDose(vaccinationForm),
          date: vaccinationForm.date,
          location: vaccinationForm.location.trim(),
          sideEffects: vaccinationForm.sideEffects.split(/[,，、\n]/).map(item => item.trim()).filter(Boolean),
          notes: vaccinationForm.notes.trim()
        };
        setVaccinationLogs(prevLogs => [record, ...prevLogs]);
        localStorage.setItem('sun_baby_vaccination_logs_v1', JSON.stringify([record, ...vaccinationLogs]));
        rememberInputSuggestion(record.vaccineName, vaccineNameSuggestions, setVaccineNameSuggestions, VACCINE_NAME_SUGGESTIONS_STORAGE_KEY);
        rememberInputSuggestion(record.location, vaccinationLocationSuggestions, setVaccinationLocationSuggestions, VACCINATION_LOCATION_SUGGESTIONS_STORAGE_KEY);
        if (vaccinationForm.doseUnit === 'custom' && String(vaccinationForm.dose || '').trim()) {
          rememberInputSuggestion(vaccinationForm.customDoseUnit, customDoseUnitSuggestions, setCustomDoseUnitSuggestions, CUSTOM_DOSE_UNIT_SUGGESTIONS_STORAGE_KEY);
        }
        setShowVaccinationModal(false);
        setVaccinationForm({ vaccineName: '', doseNumber: 1, dose: '', doseUnit: 'ml', customDoseUnit: '', date: getLocalDateInputValue(), location: '', sideEffects: '', notes: '' });
        showToast('💉 已新增疫苗接種紀錄！');
      };

      const handleSaveSolidFoodLog = (e) => {
        e.preventDefault();
        if (!solidFoodForm.foodName.trim() || !solidFoodForm.date) return;
        if (!ensureStorageCapacityForNewData()) return;
        const record = {
          id: String(Date.now()),
          foodName: solidFoodForm.foodName.trim(),
          date: solidFoodForm.date,
          amount: Number(solidFoodForm.amount) || 0,
          allergySeverity: solidFoodForm.allergySeverity,
          reactions: solidFoodForm.reactions.split(/[,，、\n]/).map(item => item.trim()).filter(Boolean),
          notes: solidFoodForm.notes.trim()
        };
        setSolidFoodLogs(prevLogs => [record, ...prevLogs]);
        localStorage.setItem('sun_baby_solid_food_logs_v1', JSON.stringify([record, ...solidFoodLogs]));
        rememberInputSuggestion(record.foodName, foodNameSuggestions, setFoodNameSuggestions, FOOD_NAME_SUGGESTIONS_STORAGE_KEY);
        setShowSolidFoodModal(false);
        setSolidFoodForm({ foodName: '', date: getLocalDateInputValue(), amount: '', allergySeverity: 'none', reactions: '', notes: '' });
        showToast('🥣 已新增副食品試吃紀錄！');
      };

      const handleDeleteLog = (id) => {
        requestCareDeleteConfirmation('照護日誌', '確定要刪除這筆照護紀錄嗎？', () => {
          if (editingLogId === id) handleCancelEditLog();
          setLogs(prevLogs => prevLogs.filter(log => log.id !== id));
          showToast('🗑️ 已刪除照護紀錄');
        });
      };

      const handleAddDoctorNote = (e) => {
        e.preventDefault();
        if (!newDoctorQuestion.trim()) return;
        if (editingDoctorNoteId !== null) {
          setDoctorNotes(prevNotes => prevNotes.map(note => (
            note.id === editingDoctorNoteId
              ? { ...note, question: newDoctorQuestion.trim(), answer: newDoctorAnswer.trim(), date: doctorNoteDate, time: doctorNoteTime, category: doctorNoteCategory }
              : note
          )).sort((a, b) => `${b.date || ''} ${b.time || ''}`.localeCompare(`${a.date || ''} ${a.time || ''}`)));
          showToast('💾 已儲存看診備忘修改！');
        } else {
          if (!ensureStorageCapacityForNewData()) return;
          setDoctorNotes(prevNotes => [
            ...prevNotes,
            { id: Date.now(), date: doctorNoteDate, time: doctorNoteTime, category: doctorNoteCategory, question: newDoctorQuestion.trim(), answer: newDoctorAnswer.trim(), answered: false, tag: doctorNoteCategory }
          ].sort((a, b) => `${b.date || ''} ${b.time || ''}`.localeCompare(`${a.date || ''} ${a.time || ''}`)));
          showToast('🏥 已新增看診問題！');
        }
        resetDoctorNoteForm();
      };

      const handleStartEditDoctorNote = (note) => {
        const draft = {
          date: note.date || getLocalDateInputValue(),
          time: note.time || '09:00',
          category: note.category || note.tag || '門診提問',
          question: note.question || '',
          answer: note.answer || ''
        };
        setEditingDoctorNoteId(note.id);
        setDoctorNoteDate(draft.date);
        setDoctorNoteTime(draft.time);
        setDoctorNoteCategory(draft.category);
        setNewDoctorQuestion(draft.question);
        setNewDoctorAnswer(draft.answer);
        doctorNoteInitialDraftRef.current = draft;
      };

      const resetDoctorNoteForm = () => {
        const date = getLocalDateInputValue();
        const time = getLocalTimeInputValue();
        const category = doctorNoteCategory;
        setEditingDoctorNoteId(null);
        setDoctorNoteDate(date);
        setDoctorNoteTime(time);
        setDoctorNoteCategory(category);
        setNewDoctorQuestion('');
        setNewDoctorAnswer('');
        doctorNoteInitialDraftRef.current = {
          date,
          time,
          category,
          question: '',
          answer: ''
        };
      };

      const handleCancelEditDoctorNote = () => {
        if (hasDoctorNoteDraftChanges()) {
          requestUnsavedChangeConfirmation(
            resetDoctorNoteForm,
            '放棄後會清除這次尚未儲存的看診備忘或門診提問，已儲存的紀錄不受影響。要繼續編輯嗎？'
          );
          return;
        }
        resetDoctorNoteForm();
      };

      const handleDeleteDoctorNote = (id) => {
        if (!window.confirm('確定要刪除這筆看診備忘嗎？')) return;
        if (editingDoctorNoteId === id) resetDoctorNoteForm();
        setDoctorNotes(prevNotes => prevNotes.filter(note => note.id !== id));
        showToast('🗑️ 已刪除看診備忘');
      };

      const handleStartEditDoctorVisitSummary = () => {
        setDoctorVisitSummaryDraft(doctorVisitSummary);
        setIsEditingDoctorVisitSummary(true);
      };

      const handleCancelEditDoctorVisitSummary = () => {
        const discardChanges = () => {
          setDoctorVisitSummaryDraft(doctorVisitSummary);
          setIsEditingDoctorVisitSummary(false);
        };
        if (doctorVisitSummaryDraft !== doctorVisitSummary) {
          requestUnsavedChangeConfirmation(
            discardChanges,
            '放棄後會清除這次尚未儲存的看診摘要，已儲存的摘要不受影響。要繼續編輯嗎？'
          );
          return;
        }
        discardChanges();
      };

      const handleSaveDoctorVisitSummary = () => {
        const summary = doctorVisitSummaryDraft.trim();
        if (!summary) {
          showToast('⚠️ 請先輸入看診摘要內容');
          return;
        }
        if (!doctorVisitSummary.trim() && !ensureStorageCapacityForNewData()) return;
        setDoctorVisitSummary(summary);
        setDoctorVisitSummaryDraft(summary);
        setIsEditingDoctorVisitSummary(false);
        showToast('💾 已儲存看診摘要');
      };

      const handleDeleteDoctorVisitSummary = () => {
        if (!window.confirm('確定要刪除看診摘要嗎？')) return;
        setDoctorVisitSummary('');
        setDoctorVisitSummaryDraft('');
        setIsEditingDoctorVisitSummary(false);
        showToast('🗑️ 已刪除看診摘要');
      };

      const filteredNotes = notes.filter(n => (
        (filterNoteCategory === '全部' || (n.category || n.tag || '未分類') === filterNoteCategory)
        && (
          !noteSearchQuery.trim()
          || `${n.title || ''} ${n.content || ''}`.toLowerCase().includes(noteSearchQuery.trim().toLowerCase())
        )
      ));
      const availableNoteCategories = [...new Set([
        '未分類',
        ...noteCategories,
        ...notes.map(note => note.category || note.tag || '未分類')
      ])].filter(category => category && category !== '全部');
      const isCareLogDateRangeInvalid = careLogStartDate && careLogEndDate && careLogStartDate > careLogEndDate;
      const filteredCareLogs = isCareLogDateRangeInvalid ? [] : logs.filter(log => (
        (!careLogStartDate || (log.date && log.date >= careLogStartDate))
        && (!careLogEndDate || (log.date && log.date <= careLogEndDate))
        && (careLogCategory === 'all' || log.type === careLogCategory)
      ));
      const doctorNoteCategories = [...new Set([
        '門診提問',
        '看診備忘',
        ...doctorNotes.map(note => note.category || note.tag || '門診提問')
      ])].filter(Boolean);
      const isDoctorNoteDateRangeInvalid = doctorNoteFilterStartDate && doctorNoteFilterEndDate && doctorNoteFilterStartDate > doctorNoteFilterEndDate;
      const filteredDoctorNotes = isDoctorNoteDateRangeInvalid ? [] : doctorNotes.filter(note => (
        (!doctorNoteFilterStartDate || (note.date && note.date >= doctorNoteFilterStartDate))
        && (!doctorNoteFilterEndDate || (note.date && note.date <= doctorNoteFilterEndDate))
        && (doctorNoteFilterCategory === 'all' || (note.category || note.tag || '門診提問') === doctorNoteFilterCategory)
        && (
          !doctorNoteSearchQuery.trim()
          || `${note.question || ''} ${note.answer || ''}`.toLowerCase().includes(doctorNoteSearchQuery.trim().toLowerCase())
        )
      ));

      const themeBg = isNightMode ? 'bg-slate-900 text-slate-100' : 'bg-amber-50/50 text-slate-800';
      const cardBg = isNightMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-amber-100';
      const headerToolsMenu = showHeaderToolsMenu && typeof document !== 'undefined'
        ? ReactDOM.createPortal(
          <div
            id="header-tools-menu"
            role="menu"
            aria-label="工具選單"
            className="fixed inset-0 z-50 overflow-y-auto bg-white text-slate-700"
            style={{ width: '100vw', height: '100dvh', top: 0, left: 0 }}
            onKeyDown={event => {
              if (event.key === 'Escape') {
                setShowHeaderToolsMenu(false);
                headerToolsMenuTriggerRef.current?.focus();
                return;
              }
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Home' || event.key === 'End') {
                event.preventDefault();
                const items = Array.from(event.currentTarget.querySelectorAll('[role="menuitem"], [role="menuitemradio"]'));
                const currentIndex = items.indexOf(document.activeElement);
                const nextIndex = event.key === 'Home'
                  ? 0
                  : event.key === 'End'
                    ? items.length - 1
                    : (currentIndex + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
                items[nextIndex]?.focus();
              }
            }}
            ref={headerToolsMenuRef}
          >
            <div className="sticky top-0 z-10 min-h-16 px-4 py-3 flex items-center justify-between border-b border-slate-200 bg-white">
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Icon name="settings" className="w-5 h-5 text-slate-700" />
                工具選單
              </h2>
              <button
                type="button"
                aria-label="關閉工具選單"
                title="關閉工具選單"
                onClick={() => {
                  setShowHeaderToolsMenu(false);
                  headerToolsMenuTriggerRef.current?.focus();
                }}
                className="w-10 h-10 flex items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
              >
                <Icon name="x" className="w-6 h-6" />
              </button>
            </div>
            <div className="px-4 pt-3 pb-1 text-xs font-bold text-slate-400">常用工具</div>
            <button
              type="button"
              role="menuitem"
              title="開啟備份與還原"
              onClick={() => {
                setShowHeaderToolsMenu(false);
                setShowBackupModal(true);
              }}
              className="w-full px-4 py-3 flex items-center gap-3 text-base font-bold border-b border-slate-100 hover:bg-amber-50"
            >
              <Icon name="database" className="w-4 h-4 text-amber-600" />
              備份與還原
            </button>
            <button
              type="button"
              role="menuitem"
              title="依目前設定下載完整記錄 PDF"
              onClick={() => {
                setShowHeaderToolsMenu(false);
                handleDownloadPDF();
              }}
              disabled={isExporting}
              className="w-full px-4 py-3 flex items-center gap-3 text-base font-bold border-b border-slate-100 hover:bg-amber-50 disabled:opacity-50"
            >
              <Icon name="download" className="w-4 h-4 text-amber-600" />
              下載 PDF
            </button>
            <button
              type="button"
              role="menuitem"
              title="匯出 PDF 設定"
              onClick={() => {
                setShowHeaderToolsMenu(false);
                openPdfSettingsModal();
              }}
              disabled={isExporting}
              className="w-full px-4 py-3 flex items-center gap-3 text-base font-bold border-b border-slate-100 hover:bg-amber-50 disabled:opacity-50"
            >
              <Icon name="settings" className="w-4 h-4 text-amber-600" />
              匯出 PDF 設定
            </button>
            <button
              type="button"
              role="menuitem"
              title="開啟筆記本"
              onClick={() => {
                setShowHeaderToolsMenu(false);
                setShowNotesModal(true);
              }}
              className="w-full px-4 py-3 flex items-center gap-3 text-base font-bold border-b border-slate-100 hover:bg-amber-50"
            >
              <Icon name="book" className="w-4 h-4 text-amber-600" />
              筆記本
            </button>
            <div className="border-t border-amber-100 my-1"></div>
            <div className="px-4 pt-3 pb-1 text-xs font-bold text-slate-400">資料與說明</div>
            <button
              type="button"
              role="menuitem"
              title="開啟資料管理"
              onClick={() => {
                setShowHeaderToolsMenu(false);
                setShowDataMgmtModal(true);
              }}
              className="w-full px-4 py-3 flex items-center gap-3 text-base font-bold border-b border-slate-100 hover:bg-amber-50"
            >
              <Icon name="trash" className="w-4 h-4 text-amber-600" />
              資料管理
            </button>
            <button
              type="button"
              role="menuitem"
              title="儲存空間管理"
              onClick={() => {
                setShowHeaderToolsMenu(false);
                refreshStorageUsage();
                setShowStorageManagerModal(true);
              }}
              className="w-full px-4 py-3 flex items-center gap-3 text-base font-bold border-b border-slate-100 hover:bg-amber-50"
            >
              <Icon name="hardDrive" className="w-4 h-4 text-amber-600" />
              儲存空間管理
            </button>
            <a
              href="./age-calculator.html"
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              title="開啟預產期與矯正月齡計算機"
              onClick={() => setShowHeaderToolsMenu(false)}
              className="w-full px-4 py-3 flex items-center gap-3 text-base font-bold border-b border-slate-100 hover:bg-amber-50"
            >
              <span aria-hidden="true">🧮</span>
              計算機
            </a>
            <button
              type="button"
              role="menuitem"
              title="說明與特色"
              onClick={() => {
                setShowHeaderToolsMenu(false);
                setShowHelpModal(true);
              }}
              className="w-full px-4 py-3 flex items-center gap-3 text-base font-bold border-b border-slate-100 hover:bg-amber-50"
            >
              <Icon name="info" className="w-4 h-4 text-amber-600" />
              說明與特色
            </button>
            <div className="border-t border-amber-100 my-1"></div>
            <div className="px-4 pt-3 pb-1 text-xs font-bold text-slate-400">夜間模式</div>
            {[
              { value: 'dark', label: '開啟', icon: 'moon' },
              { value: 'light', label: '關閉', icon: 'sun' },
              { value: 'system', label: '跟隨裝置', icon: 'clock' }
            ].map(option => (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={themeMode === option.value}
                onClick={() => {
                  setShowHeaderToolsMenu(false);
                  handleSetThemeMode(option.value);
                }}
                className="w-full px-4 py-3 flex items-center justify-between text-base font-bold border-b border-slate-100 hover:bg-amber-50"
              >
                <span className="flex items-center gap-2">
                  <Icon name={option.icon} className="w-4 h-4 text-amber-600" />
                  {option.label}
                </span>
                {themeMode === option.value && <span aria-hidden="true">✓</span>}
              </button>
            ))}
          </div>,
          document.body
        )
        : null;
      const themeModeMenu = showThemeMenu && typeof document !== 'undefined'
        ? ReactDOM.createPortal(
          <div
            id="theme-mode-menu"
            role="menu"
            aria-label="選擇夜間模式"
            className="fixed z-50 rounded-xl border shadow-xl bg-white text-slate-800"
            style={{ width: '11rem', top: themeMenuPosition.top, right: themeMenuPosition.right }}
            onKeyDown={event => {
              if (event.key === 'Escape') {
                setShowThemeMenu(false);
                themeMenuTriggerRef.current?.focus();
                return;
              }
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Home' || event.key === 'End') {
                event.preventDefault();
                const items = Array.from(event.currentTarget.querySelectorAll('[role="menuitemradio"]'));
                const currentIndex = items.indexOf(document.activeElement);
                const nextIndex = event.key === 'Home'
                  ? 0
                  : event.key === 'End'
                    ? items.length - 1
                    : (currentIndex + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
                items[nextIndex]?.focus();
              }
            }}
            ref={themeMenuRef}
          >
            {[
              { value: 'dark', label: '開啟', icon: 'moon' },
              { value: 'light', label: '關閉', icon: 'sun' },
              { value: 'system', label: '跟隨裝置', icon: 'clock' }
            ].map(option => (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={themeMode === option.value}
                onClick={() => handleSetThemeMode(option.value)}
                ref={option.value === 'dark' ? firstThemeMenuItemRef : null}
                className="w-full px-3 py-2 text-xs text-left flex items-center gap-2"
                style={{
                  backgroundColor: themeMode === option.value ? '#fef3c7' : '#ffffff',
                  color: '#1e293b',
                  fontWeight: themeMode === option.value ? 'bold' : 'normal'
                }}
              >
                <Icon name={option.icon} className="w-4 h-4" />
                <span>{option.label}{themeMode === option.value ? '（目前）' : ''}</span>
              </button>
            ))}
          </div>,
          document.body
        )
        : null;

      const appLockEnrollmentContent = pendingAppLockEnrollment ? (
        <div className="space-y-3">
          <p className="text-xs leading-relaxed text-slate-600">
            請將復原碼抄寫在紙本或保存至可信任的密碼管理器，也可複製或下載保存。取得復原碼的人可以重設門鎖，請妥善保存。復原碼只會顯示這一次，不會存入備份；若密碼和復原碼都遺失且沒有照護資料備份，應用程式無法提供安全的自助復原。
          </p>
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center font-mono text-sm font-bold text-amber-900">
            {pendingAppLockEnrollment.recoveryCode}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyAppLockRecoveryCode}
              className="flex-1 py-2 text-xs border rounded-xl text-slate-600 font-bold hover:bg-slate-50"
            >
              <Icon name="copy" className="w-4 h-4 inline mr-1" />
              複製復原碼
            </button>
            <button
              type="button"
              onClick={handleDownloadAppLockRecoveryCode}
              className="flex-1 py-2 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md"
            >
              <Icon name="download" className="w-4 h-4 inline mr-1" />
              下載復原碼
            </button>
          </div>
          <label className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
            <input
              type="checkbox"
              checked={appLockAcknowledgedRecovery}
              onChange={event => setAppLockAcknowledgedRecovery(event.target.checked)}
              className="mt-0.5"
            />
            <span>我已將復原碼妥善保存，並了解備份不會包含密碼或復原碼。</span>
          </label>
          <button
            type="button"
            onClick={handleConfirmAppLockEnrollment}
            disabled={!appLockAcknowledgedRecovery || appLockBusy}
            className="w-full rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-white hover:bg-amber-600 disabled:opacity-50"
          >
            確認並啟用門鎖
          </button>
        </div>
      ) : (
        <form onSubmit={handlePrepareAppLockEnrollment} className="space-y-3">
          <p className="text-xs leading-relaxed text-slate-600">
            設定本機密碼並確認。密碼限 4 至 8 個英文字母、數字或半形符號，不可包含空格或中文。密碼不會以明文保存；此門鎖僅阻擋介面，不會加密本機照護資料。
          </p>
          <label className="block text-xs font-semibold text-slate-600">
            設定密碼（4 至 8 個英數字或半形符號）
            <div className="relative mt-1">
              <input
                type={showAppLockPassword ? 'text' : 'password'}
                aria-label="設定密碼"
                autoComplete="new-password"
                value={appLockPassword}
                onChange={event => setAppLockPassword(event.target.value.replace(/[^\x21-\x7E]/g, ''))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 pr-11 text-sm font-normal text-slate-800"
                required
              />
              <button
                type="button"
                onClick={() => setShowAppLockPassword(visible => !visible)}
                aria-label={showAppLockPassword ? '隱藏密碼' : '顯示密碼'}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
              >
                <Icon name="eye" className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            確認密碼
            <div className="relative mt-1">
              <input
                type={showAppLockPasswordConfirm ? 'text' : 'password'}
                aria-label="確認密碼"
                autoComplete="new-password"
                value={appLockPasswordConfirm}
                onChange={event => setAppLockPasswordConfirm(event.target.value.replace(/[^\x21-\x7E]/g, ''))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 pr-11 text-sm font-normal text-slate-800"
                required
              />
              <button
                type="button"
                onClick={() => setShowAppLockPasswordConfirm(visible => !visible)}
                aria-label={showAppLockPasswordConfirm ? '隱藏確認密碼' : '顯示確認密碼'}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
              >
                <Icon name="eye" className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>
          </label>
          {appLockError && <p role="alert" className="text-xs font-bold text-red-700">{appLockError}</p>}
          <button
            type="submit"
            disabled={appLockBusy}
            className="w-full rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-white hover:bg-amber-600 disabled:opacity-50"
          >
            繼續並產生復原碼
          </button>
        </form>
      );

      if (!appLockState.isUnlocked) {
        const requiresReenrollment = appLockState.config?.status === 'reenroll';
        const invalidLockConfig = appLockState.config?.status === 'error';
        return (
          <main className="min-h-screen flex items-center justify-center bg-amber-50/50 p-4">
            <section className="w-full max-w-md rounded-2xl border bg-white p-5 shadow-xl space-y-4">
              <h1 className="text-lg font-bold text-amber-700">
                <span aria-hidden="true">🔑</span>{' '}
                {requiresReenrollment ? '重新設定本機門鎖' : invalidLockConfig ? '門鎖設定無法讀取' : '本機門鎖'}
              </h1>
              {requiresReenrollment ? (
                <>
                  <p className="text-xs leading-relaxed text-slate-600">
                    復原碼已重設舊門鎖。照護資料未變更，請設定新密碼並保存新的復原碼後繼續。
                  </p>
                  {appLockEnrollmentContent}
                  {pendingAppLockEnrollment && appLockError && (
                    <p role="alert" className="text-xs font-bold text-red-700">{appLockError}</p>
                  )}
                </>
              ) : invalidLockConfig ? (
                <p role="alert" className="text-xs leading-relaxed text-red-700">
                  門鎖設定資料無法讀取，因此不會開放應用程式介面。照護資料仍保存在本機；此門鎖不提供略過或免驗證的重設方式。
                </p>
              ) : (
                <>
                  <form onSubmit={handleUnlockApp} className="space-y-3">
                    <label className="block text-xs font-semibold text-slate-600">
                      密碼
                      <div className="relative mt-1">
                        <input
                          type={showAppLockUnlockPassword ? 'text' : 'password'}
                          aria-label="密碼"
                          autoComplete="current-password"
                          value={appLockPassword}
                          onChange={event => setAppLockPassword(event.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 pr-11 text-sm font-normal text-slate-800"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowAppLockUnlockPassword(visible => !visible)}
                          aria-label={showAppLockUnlockPassword ? '隱藏解鎖密碼' : '顯示解鎖密碼'}
                          className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                        >
                          <Icon name="eye" className="w-5 h-5" strokeWidth={1.5} />
                        </button>
                      </div>
                    </label>
                    <button
                      type="submit"
                      disabled={appLockBusy}
                      className="w-full rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-white hover:bg-amber-600 disabled:opacity-50"
                    >
                      解鎖
                    </button>
                  </form>
                  <form onSubmit={handleRecoverAppLock} className="space-y-3 border-t border-slate-200 pt-3">
                    <p className="text-xs leading-relaxed text-slate-600">
                      忘記密碼時，輸入設定門鎖時保存的復原碼。沒有復原碼就無法重設門鎖。
                    </p>
                    <label className="block text-xs font-semibold text-slate-600">
                      復原碼
                      <div className="relative mt-1">
                        <input
                          type={showAppLockRecoveryCode ? 'text' : 'password'}
                          aria-label="復原碼"
                          autoComplete="off"
                          value={appLockRecoveryCode}
                          onChange={event => setAppLockRecoveryCode(event.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 pr-11 text-sm font-normal text-slate-800"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowAppLockRecoveryCode(visible => !visible)}
                          aria-label={showAppLockRecoveryCode ? '隱藏復原碼' : '顯示復原碼'}
                          className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                        >
                          <Icon name="eye" className="w-5 h-5" strokeWidth={1.5} />
                        </button>
                      </div>
                    </label>
                    <button
                      type="submit"
                      disabled={appLockBusy}
                      className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                      使用復原碼重設門鎖
                    </button>
                  </form>
                  {appLockError && <p role="alert" className="text-xs font-bold text-red-700">{appLockError}</p>}
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    門鎖只保護介面；可讀取此裝置瀏覽器儲存資料或使用開發者工具的人仍可能直接存取未加密的照護資料。
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setLockedAppClearAcknowledged(false);
                      setLockedAppClearError('');
                      setShowLockedAppClearConfirmation(true);
                    }}
                    className="w-full rounded-xl border border-red-200 px-4 py-2 text-sm font-bold text-red-700 hover:bg-red-100 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Icon name="trash" className="w-3.5 h-3.5" />
                    忘記密碼且沒有復原碼？清除所有資料並還原預設設定
                  </button>
                  {showLockedAppClearConfirmation && (
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[70]">
                      <section
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="locked-app-clear-title"
                        aria-describedby="locked-app-clear-description"
                        className="w-full max-w-md rounded-2xl border bg-white p-5 shadow-xl space-y-4"
                      >
                        <h2 id="locked-app-clear-title" className="text-base font-bold text-red-700">
                          清除所有資料並恢復使用？
                        </h2>
                        <p id="locked-app-clear-description" className="text-xs leading-relaxed text-slate-600">
                          這是忘記密碼且沒有復原碼時的最後手段。此流程不驗證身分，任何能操作此裝置的人都可以執行。
                        </p>
                        <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-700">
                          確認後會永久清除本機所有寶寶基本資料、照護與成長紀錄、筆記、提醒、行事曆、應用程式設定及門鎖。沒有另存備份檔案就無法復原；已下載的備份檔案不會刪除。
                        </p>
                        <label className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                          <input
                            type="checkbox"
                            checked={lockedAppClearAcknowledged}
                            onChange={event => setLockedAppClearAcknowledged(event.target.checked)}
                            className="mt-0.5"
                          />
                          <span>我了解這會刪除本機所有資料並還原預設設定，且未備份的資料無法復原。</span>
                        </label>
                        {lockedAppClearError && (
                          <p role="alert" className="text-xs font-bold text-red-700">{lockedAppClearError}</p>
                        )}
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShowLockedAppClearConfirmation(false);
                              setLockedAppClearAcknowledged(false);
                              setLockedAppClearError('');
                            }}
                            disabled={lockedAppClearBusy}
                            className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                          >
                            返回門鎖
                          </button>
                          <button
                            type="button"
                            onClick={handleClearLockedAppData}
                            disabled={!lockedAppClearAcknowledged || lockedAppClearBusy}
                            className="flex-1 rounded-xl bg-red-500 px-4 py-2 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-50"
                          >
                            {lockedAppClearBusy ? '正在清除…' : '清除資料並恢復使用'}
                          </button>
                        </div>
                      </section>
                    </div>
                  )}
                </>
              )}
            </section>
          </main>
        );
      }

      return (
        <div className={`min-h-screen font-sans ${themeBg} transition-colors duration-200 relative`}>
          {showPostUnlockLockChoice && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[80]">
              <section
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="post-unlock-lock-choice-title"
                aria-describedby="post-unlock-lock-choice-description"
                className="w-full max-w-md rounded-2xl border bg-white p-5 shadow-xl space-y-4"
              >
                <h2 id="post-unlock-lock-choice-title" className="text-base font-bold text-amber-700">
                  🔑 本機門鎖設定
                </h2>
                <p id="post-unlock-lock-choice-description" className="text-xs leading-relaxed text-slate-600">
                  密碼已驗證成功。要維持本機門鎖開啟，或關閉本機門鎖？
                </p>
                <div className="grid gap-2">
                  <button
                    type="button"
                    onClick={handleKeepAppLockEnabled}
                    className="w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-600"
                  >
                    維持門鎖開啟
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseAppLockAfterUnlock}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
                  >
                    關閉本機門鎖
                  </button>
                </div>
              </section>
            </div>
          )}
          {showAppLockModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[70]">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="app-lock-title"
                className="w-full max-w-md rounded-2xl border bg-white p-5 shadow-xl space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <h2 id="app-lock-title" className="text-sm font-bold text-amber-700">
                    <span aria-hidden="true">🔑</span> 本機門鎖設定
                  </h2>
                  <button
                    type="button"
                    aria-label="關閉本機門鎖設定"
                    onClick={() => {
                      setShowAppLockModal(false);
                      setPendingAppLockEnrollment(null);
                      setAppLockPassword('');
                      setAppLockPasswordConfirm('');
                      setShowAppLockCurrentPassword(false);
                      setAppLockError('');
                    }}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-slate-600">
                  本機門鎖只保存在此裝置，不會納入備份與還原。還原到其他裝置後，請在該裝置重新設定門鎖；匯入備份不會更改此裝置的門鎖設定。
                </p>
                {appLockModalMode === 'disable' ? (
                  <>
                    <p className="text-xs leading-relaxed text-slate-600">
                      本機門鎖目前已啟用。關閉前請再次輸入目前密碼；關閉不會刪除照護資料。
                    </p>
                    <form onSubmit={handleDisableAppLock} className="space-y-3">
                      <label className="block text-xs font-semibold text-slate-600">
                        目前密碼
                        <div className="relative mt-1">
                          <input
                            type={showAppLockCurrentPassword ? 'text' : 'password'}
                            aria-label="目前密碼"
                            autoComplete="current-password"
                            value={appLockPassword}
                            onChange={event => setAppLockPassword(event.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 pr-11 text-sm font-normal text-slate-800"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowAppLockCurrentPassword(visible => !visible)}
                            aria-label={showAppLockCurrentPassword ? '隱藏目前密碼' : '顯示目前密碼'}
                            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                          >
                            <Icon name="eye" className="w-5 h-5" strokeWidth={1.5} />
                          </button>
                        </div>
                      </label>
                      {appLockError && <p role="alert" className="text-xs font-bold text-red-700">{appLockError}</p>}
                      <button
                        type="submit"
                        disabled={appLockBusy}
                        className="w-full rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-white hover:bg-amber-600 disabled:opacity-50"
                      >
                        確認關閉門鎖
                      </button>
                    </form>
                  </>
                ) : (
                  <>
                    {appLockEnrollmentContent}
                    {pendingAppLockEnrollment && appLockError && (
                      <p role="alert" className="text-xs font-bold text-red-700">{appLockError}</p>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
          {toastMsg && (
            <div
              style={{
                position: 'fixed',
                top: 'max(20px, env(safe-area-inset-top))',
                left: '0',
                width: '100vw',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 2147483647,
                pointerEvents: 'none'
              }}
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              <div
                style={{
                  pointerEvents: 'auto',
                  maxWidth: 'calc(100vw - 32px)',
                  backgroundColor: '#1e293b',
                  color: '#fff',
                  padding: '10px 16px',
                  borderRadius: '12px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  boxShadow: '0 10px 25px -5px rgba(0,0,0,.3)',
                  border: '1px solid #334155',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  textAlign: 'center'
                }}
              >
                  {isInfoToast && <span className="shrink-0" aria-hidden="true">ℹ️</span>}
                <span>{toastMsg}</span>
              </div>
            </div>
          )}

          {/* Header Bar */}
          <header className={`sticky top-0 z-30 border-b overflow-hidden ${isNightMode ? 'bg-slate-900 border-slate-800' : 'bg-amber-500 text-white border-amber-600'}`}>
            <div className="max-w-4xl mx-auto min-w-0 px-3 py-3 sm:px-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center space-x-2 min-w-0">
                <div className="shrink-0">
                  <span aria-hidden="true" style={{ fontSize: '20px', lineHeight: 1 }}>☀️</span>
                </div>
                <div className="min-w-0">
                  <h1 className="font-bold text-base flex items-center gap-2">巴掌小太陽</h1>
                  <p className="text-[11px] opacity-90">早產兒照護小幫手</p>
                </div>
              </div>
              <div className="header-tools flex items-center justify-end min-w-0 w-full max-w-full sm:w-auto sm:justify-end">
                {isMobileViewport && (
                  <>
                    <button
                      ref={headerToolsMenuTriggerRef}
                      type="button"
                      onClick={event => {
                        if (showHeaderToolsMenu) {
                          setShowHeaderToolsMenu(false);
                          return;
                        }
                        const buttonRect = event.currentTarget.getBoundingClientRect();
                        setHeaderToolsMenuPosition({
                          top: Math.max(8, Math.min(buttonRect.bottom + 4, window.innerHeight - 360)),
                          right: Math.max(8, window.innerWidth - buttonRect.right)
                        });
                        setShowHeaderToolsMenu(true);
                      }}
                      aria-haspopup="menu"
                      aria-expanded={showHeaderToolsMenu}
                      aria-controls="header-tools-menu"
                      className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors flex items-center gap-2 shadow-sm"
                      title="開啟工具選單"
                    >
                      <Icon name="settings" className="w-4 h-4" />
                      <span>工具選單</span>
                    </button>
                    {headerToolsMenu}
                  </>
                )}
                {!isMobileViewport && (
                <div className="header-tools-desktop flex flex-nowrap items-center justify-end gap-1.5">
                  <button
                    onClick={() => setShowNotesModal(true)}
                    className="px-2.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-sm flex-shrink-0"
                    title="開啟筆記本"
                  >
                    <Icon name="book" className="w-4 h-4" />
                    <span>筆記本</span>
                  </button>
                  <button
                    onClick={() => setShowBackupModal(true)}
                    className="px-2.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-sm flex-shrink-0"
                    title="開啟備份與還原"
                  >
                    <Icon name="database" className="w-4 h-4" />
                    <span>備份與還原</span>
                  </button>
                  <button
                    onClick={() => setShowDataMgmtModal(true)}
                    className="px-2.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-sm flex-shrink-0"
                    title="開啟資料管理"
                  >
                    <Icon name="trash" className="w-4 h-4" />
                    <span>資料管理</span>
                  </button>
                  <button
                    onClick={() => {
                      refreshStorageUsage();
                      setShowStorageManagerModal(true);
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-sm flex-shrink-0"
                    title="儲存空間管理"
                  >
                    <Icon name="hardDrive" className="w-4 h-4" />
                    <span>儲存空間</span>
                  </button>
                  <a
                    href="./age-calculator.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-sm flex-shrink-0"
                    title="開啟預產期與矯正月齡計算機"
                  >
                    <span aria-hidden="true">🧮</span>
                    <span>計算機</span>
                  </a>
                  <div className="flex items-center rounded-xl bg-amber-600 text-white shadow-sm flex-shrink-0">
                    <button
                      onClick={() => handleDownloadPDF()}
                      disabled={isExporting}
                      className="px-2.5 py-1.5 text-xs font-bold transition-colors flex items-center gap-1 disabled:opacity-50"
                      title="依目前設定下載完整記錄 PDF"
                    >
                      <Icon name="download" className="w-4 h-4" />
                      <span>PDF</span>
                    </button>
                    <button
                      onClick={openPdfSettingsModal}
                      disabled={isExporting}
                      className="p-1.5 border-l border-amber-400/60 hover:bg-amber-700 rounded-r-xl transition-colors disabled:opacity-50"
                      title="匯出 PDF 設定"
                    >
                      <Icon name="settings" className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => setShowHelpModal(true)}
                    className="p-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white transition-colors flex-shrink-0"
                    title="說明與特色"
                  >
                    <Icon name="info" className="w-4 h-4" />
                  </button>
                  <button
                    ref={themeMenuTriggerRef}
                    onClick={event => {
                      if (showThemeMenu) {
                        setShowThemeMenu(false);
                        return;
                      }
                      const buttonRect = event.currentTarget.getBoundingClientRect();
                      setThemeMenuPosition({
                        top: Math.max(8, Math.min(buttonRect.bottom + 4, window.innerHeight - 160)),
                        right: Math.max(8, window.innerWidth - buttonRect.right)
                      });
                      setShowThemeMenu(true);
                    }}
                    aria-haspopup="menu"
                    aria-expanded={showThemeMenu}
                    aria-controls="theme-mode-menu"
                    aria-label={`夜間模式：${themeMode === 'light' ? '關閉' : themeMode === 'dark' ? '開啟' : '跟隨裝置'}`}
                    className="p-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white transition-colors flex-shrink-0"
                    title={`夜間模式：${themeMode === 'light' ? '關閉' : themeMode === 'dark' ? '開啟' : '跟隨裝置'}`}
                  >
                    <Icon name="moon" className="w-4 h-4" />
                  </button>
                  {themeModeMenu}
                </div>
                )}
              </div>
            </div>
          </header>

          <main className="max-w-4xl mx-auto px-3 pt-4 pb-20 sm:px-4 md:px-6 lg:px-8 xl:px-10" style={{ paddingBottom: 'calc(5rem + env(safe-area-inset-bottom))' }}>
            {/* Baby Info Card */}
            <div className={`p-4 rounded-2xl border shadow-sm mb-4 md:p-5 ${cardBg}`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between md:gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-full bg-amber-200 flex items-center justify-center text-2xl shadow-inner shrink-0">
                    👶
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold">
                        {babyInfo.name ? `${babyInfo.name} 寶寶` : '小太陽寶寶'}
                      </h2>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                        {babyInfo.gender === 'girl' ? '👧 女寶' : '👦 男寶'}
                      </span>
                      <button
                        onClick={handleOpenEditModal}
                        className="px-2 py-0.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-800 text-xs flex items-center gap-1 font-semibold transition-colors"
                      >
                        <Icon name="edit" className="w-3 h-3" />
                        <span>自訂/修改</span>
                      </button>
                    </div>
                    <div className="text-xs font-bold text-amber-600 mt-0.5 flex items-center gap-1">
                      <span className="w-5 shrink-0">⚡️</span>
                      <span>{ageData.correctedText.replace(/^矯正\s*/, '矯正月齡 ')}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <span className="w-5 shrink-0"></span>
                        <span>{ageData.chronoText.replace(/^實際\s*/, '實際月齡 ')} {babyInfo.gestationalWeeks ? `(${babyInfo.gestationalWeeks}週出生)` : ''}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-[11px] text-slate-400">當前體重</div>
                  <div className="text-xl font-black text-amber-600">
                    {latestWeightDisplay ? `${latestWeightDisplay} kg` : '— kg'}
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-4 no-scrollbar">
              {[
                { id: 'dashboard', label: '☀️ 今日快照' },
                { id: 'growth', label: '📈 矯正月齡生長曲線' },
                { id: 'care', label: '🍼 照護日誌' },
                { id: 'doctor', label: '🏥 門診提問與看診備忘' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-2 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all ${
                    activeTab === tab.id
                      ? 'bg-amber-500 text-white shadow-md'
                      : 'bg-white border text-slate-600 hover:bg-amber-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Dashboard */}
            {activeTab === 'dashboard' && (
              <div className="space-y-4">
                <h3 className="font-bold text-base flex items-center gap-2 whitespace-nowrap">
                  ☀️ <span>今日快照</span>
                </h3>
                <div className={`p-4 rounded-2xl border ${cardBg}`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-sm flex items-center gap-1.5">
                      🍼
                      今日總奶量進度（目前設定的每日目標）
                    </span>
                    <span className="text-base font-bold text-amber-600">
                      {todayTotalMilk} / {babyInfo.targetDailyMilk || '0'} ml
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full transition-all duration-500" style={{ width: `${milkPercent}%` }}></div>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2 text-right">
                    {targetMilkNum > 0 ? `已達成每日目標的 ${milkPercent}%` : '未設定每日目標奶量 (可點擊「自訂/修改」設定)'}
                  </p>
                </div>

                <div className={`p-4 rounded-2xl border ${cardBg}`}>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-sm">☀️ 照護提醒</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        僅在網頁開啟時提示；關閉只暫停提示，不會刪除資料，重新開啟後仍會顯示尚未完成的到期提醒。
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        提醒會納入「備份與還原」；更換裝置時，請先備份再匯入。
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        aria-label={areCareRemindersEnabled ? '關閉照護提醒' : '開啟照護提醒'}
                        aria-pressed={areCareRemindersEnabled}
                        onClick={() => {
                          const nextEnabled = !areCareRemindersEnabled;
                          requestUnsavedChangeConfirmation(
                            () => {
                              setAreCareRemindersEnabled(nextEnabled);
                              showToast(nextEnabled
                                ? '🔔 已開啟照護提醒。'
                                : '⏸️ 已關閉照護提醒；已設定的提醒資料仍會保留。');
                            },
                            nextEnabled
                              ? '開啟後，提醒只會在網頁開啟時顯示，不會在關閉網頁後推播。提醒僅為照護輔助，請依醫療團隊建議安排照護。'
                              : '關閉後會暫停到期提示，但已設定的提醒資料會保留。提醒僅為照護輔助，請依醫療團隊建議安排照護。',
                            {
                              title: nextEnabled ? '要開啟照護提醒嗎？' : '要關閉照護提醒嗎？',
                              cancelLabel: '取消',
                              confirmLabel: nextEnabled ? '開啟提醒' : '關閉提醒'
                            }
                          );
                        }}
                        className="shrink-0 px-3 py-2 rounded-xl bg-amber-100 text-amber-800 text-xs font-bold hover:bg-amber-200"
                      >
                        {areCareRemindersEnabled ? '關閉提醒' : '開啟提醒'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (showReminderForm) {
                            handleRequestCloseCareReminderForm();
                            return;
                          }
                          if (!isReminderFormDraftDirty) {
                            setEditingReminderId(null);
                            setReminderTitle('');
                            setReminderDateTime(getReminderDefaultDateTime());
                            resetReminderRepeatSettings();
                            setHasUnsavedReminderFormChanges(false);
                          }
                          setIsReminderFormDraftDirty(true);
                          setShowReminderForm(true);
                        }}
                        className="shrink-0 px-3 py-2 rounded-xl bg-amber-100 text-amber-800 text-xs font-bold hover:bg-amber-200"
                      >
                        {showReminderForm ? '收起' : '設定提醒'}
                      </button>
                    </div>
                  </div>

                  {showReminderForm && (
                    <form onSubmit={handleAddCareReminder} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-start">
                      <div className="min-w-0">
                        <label className="block text-xs font-semibold text-slate-600">
                          提醒事項
                          <input
                            type="text"
                            value={reminderTitle}
                            onChange={event => {
                              setReminderTitle(event.target.value);
                              setIsReminderFormDraftDirty(true);
                              setHasUnsavedReminderFormChanges(true);
                            }}
                            list="care-reminder-title-suggestions"
                            maxLength={80}
                            placeholder="例如：餵奶、尿布（可留空）"
                            className="mt-1 w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2 text-sm font-normal text-slate-800"
                          />
                          <datalist id="care-reminder-title-suggestions">
                            {careReminderTitleSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                          </datalist>
                        </label>
                        <div className="mt-3 text-xs font-semibold text-slate-600">
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="flex items-center gap-2 font-medium">
                              <input
                                type="checkbox"
                                checked={repeatReminder}
                                onChange={event => {
                                  setRepeatReminder(event.target.checked);
                                  setIsReminderFormDraftDirty(true);
                                  setHasUnsavedReminderFormChanges(true);
                                }}
                                className="h-4 w-4 accent-amber-500"
                              />
                              重複提醒
                            </label>
                          </div>
                          {repeatReminder && (
                            <div className="mt-2 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="shrink-0">每隔</span>
                                <input
                                  type="number"
                                  min="1"
                                  max={repeatIntervalUnit === 'hours' ? 24 : 1440}
                                  step="1"
                                  value={repeatIntervalValue}
                                  onChange={event => {
                                    setRepeatIntervalValue(event.target.value);
                                    setIsReminderFormDraftDirty(true);
                                    setHasUnsavedReminderFormChanges(true);
                                  }}
                                  required
                                  aria-label="重複提醒間隔"
                                  className="w-20 rounded-xl border border-slate-200 px-2 py-2 text-sm font-normal text-slate-800"
                                />
                                <select
                                  value={repeatIntervalUnit}
                                  onChange={event => {
                                    setRepeatIntervalUnit(event.target.value);
                                    setIsReminderFormDraftDirty(true);
                                    setHasUnsavedReminderFormChanges(true);
                                  }}
                                  aria-label="重複提醒間隔單位"
                                  className="rounded-xl border border-slate-200 px-2 py-2 text-sm font-normal text-slate-800"
                                >
                                  <option value="minutes">分鐘</option>
                                  <option value="hours">小時</option>
                                </select>
                              </div>
                              <p className="whitespace-nowrap text-[11px] font-normal text-slate-500">
                                未完成時依間隔再提醒；完成本次後重新計時。
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="min-w-0 text-xs font-semibold text-slate-600">
                        <div className="mt-1 grid grid-cols-[1.2fr_1fr] gap-2">
                          <label htmlFor="care-reminder-date">提醒日期</label>
                          <label htmlFor="care-reminder-time">提醒時間</label>
                          <input
                            type="date"
                            id="care-reminder-date"
                            aria-label="提醒日期"
                            value={reminderDateTime.slice(0, 10)}
                            onChange={event => {
                              setReminderDateTime(`${event.target.value}T${reminderDateTime.slice(11, 16)}`);
                              setIsReminderFormDraftDirty(true);
                              setHasUnsavedReminderFormChanges(true);
                            }}
                            required
                            className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2 text-sm font-normal text-slate-800"
                          />
                          <input
                            type="text"
                            id="care-reminder-time"
                            inputMode="numeric"
                            aria-label="提醒時間（24 小時制）"
                            placeholder="HH:mm"
                            pattern="(?:[01][0-9]|2[0-3]):[0-5][0-9]"
                            title="請輸入 24 小時制時間，例如 16:41"
                            value={reminderDateTime.slice(11, 16)}
                            onChange={event => {
                              setReminderDateTime(`${reminderDateTime.slice(0, 10)}T${event.target.value}`);
                              setIsReminderFormDraftDirty(true);
                              setHasUnsavedReminderFormChanges(true);
                            }}
                            required
                            className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2 text-sm font-normal text-slate-800"
                          />
                        </div>
                      </div>
                      <div className="mt-4 pt-2 flex flex-wrap items-center gap-2">
                        <button type="submit" className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-white hover:bg-amber-600">
                          {editingReminderId !== null ? '更新' : '儲存'}
                        </button>
                        {editingReminderId !== null && (
                          <button
                            type="button"
                            onClick={handleRequestCloseCareReminderForm}
                            className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50"
                          >
                            取消
                          </button>
                        )}
                      </div>
                    </form>
                  )}

                  {careReminders.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {careReminders
                        .slice()
                        .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
                        .map(reminder => {
                          const isDue = new Date(reminder.dueAt).getTime() <= reminderNow;
                          const isRepeating = getCareReminderRepeatInterval(reminder) !== null;
                          return (
                            <div key={reminder.id} className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2 ${isDue ? 'bg-amber-100 text-amber-900' : 'bg-slate-50 text-slate-700'}`}>
                              <div className="min-w-0">
                                <div className="truncate text-sm font-semibold">{reminder.title || '照護提醒'}</div>
                                <div className="text-xs opacity-75">
                                  {isDue ? '已到期' : '預定'} · {new Date(reminder.dueAt).toLocaleString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })}
                                  {isRepeating && (
                                    <span>
                                      {' · 每隔 '}
                                      {reminder.repeatIntervalMinutes % 60 === 0
                                        ? `${reminder.repeatIntervalMinutes / 60} 小時`
                                        : `${reminder.repeatIntervalMinutes} 分鐘`}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleEditCareReminder(reminder)}
                                  className="rounded-lg px-2 py-1 text-xs font-bold hover:bg-white/70"
                                  aria-label={`編輯提醒：${reminder.title || '照護提醒'}`}
                                >
                                  編輯
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCompleteCareReminder(reminder)}
                                  className="rounded-lg px-2 py-1 text-xs font-bold hover:bg-white/70"
                                  aria-label={isRepeating ? `完成本次提醒：${reminder.title || '照護提醒'}` : `完成提醒：${reminder.title || '照護提醒'}`}
                                >
                                  {isRepeating ? '完成本次' : '完成'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCareReminder(reminder)}
                                  className="rounded-lg px-2 py-1 text-xs font-bold text-red-700 hover:bg-white/70"
                                  aria-label={`刪除提醒：${reminder.title || '照護提醒'}`}
                                >
                                  刪除
                                </button>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                  <p className="mt-3 text-[11px] text-slate-400">
                    提醒時間請依照家長安排與醫療團隊建議設定；這不是醫療建議，也不會在關閉網頁後推播。
                  </p>
                </div>
                {(() => {
                  const warmMessages = [
                    '你和寶寶，正用自己的步調一起成長。',
                    '每一份細心陪伴，都是送給寶寶的溫暖。',
                    '今天不必完美，也記得溫柔照顧自己。',
                    '小小的日子裡，也有值得珍藏的光。',
                    '不必和誰比較，你們的旅程有自己的節奏。',
                    '照顧寶寶的你，也值得被好好照顧。',
                    '今天辛苦了，請給自己一個溫柔的肯定。',
                    '每一個平凡的今天，都藏著愛的力量。',
                    '寶寶的每一份努力，都值得被溫柔看見。',
                    '你已經做得很好，今天也一起慢慢來。'
                  ];
                  const today = new Date();
                  const dayKey = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
                  const dailySeed = Array.from(dayKey).reduce(
                    (seed, character) => (seed * 31 + character.charCodeAt(0)) >>> 0,
                    0
                  );
                  const message = warmMessages[dailySeed % warmMessages.length];
                  return (
                    <div className={`p-4 rounded-2xl border ${cardBg}`}>
                      <p className="font-bold text-sm">🌱 今日暖心小語</p>
                      <p className="text-xs text-slate-500 mt-1">{message}</p>
                    </div>
                  );
                })()}
                <div className={`p-4 rounded-2xl border ${cardBg}`}>
                  <p className="font-bold text-sm">💌 製作一張祝福卡片</p>
                  <p className="text-xs text-slate-500 mt-1">寫下想對寶寶說的話，預覽後下載 JPG 留作紀念。</p>
                  <button
                    type="button"
                    onClick={handleOpenBlessingCardModal}
                    className="mt-3 rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-white hover:bg-amber-600"
                  >
                    開始製作
                  </button>
                </div>
              </div>
            )}

            {/* Tab 2: Growth Chart */}
            {activeTab === 'growth' && (
              <div className={`p-4 rounded-2xl border space-y-4 md:p-5 ${cardBg}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3 md:gap-3">
                  <h3 className="font-bold text-base flex items-center gap-2 whitespace-nowrap">
                    📈 <span>矯正月齡生長曲線圖表</span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex rounded-xl bg-slate-100 p-1 text-xs">
                      {[
                        { id: 'weight', label: '體重' },
                        { id: 'height', label: '身長' },
                        { id: 'head', label: '頭圍' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          onClick={() => {
                            if (selectedMetric !== m.id) {
                              setSelectedMetric(m.id);
                              showToast(`📈 已切換為${m.label}生長曲線`);
                            }
                          }}
                          className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                            selectedMetric === m.id ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-600'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex rounded-xl bg-slate-100 p-1 text-xs">
                      <button
                        onClick={() => {
                          if (selectedGender !== 'boy') {
                            setSelectedGender('boy');
                            showToast('👦 已切換為男寶生長曲線');
                          }
                        }}
                        className={`px-2 py-1 rounded-lg font-bold transition-all ${selectedGender === 'boy' ? 'bg-blue-500 text-white' : 'text-slate-600'}`}
                      >
                        男
                      </button>
                      <button
                        onClick={() => {
                          if (selectedGender !== 'girl') {
                            setSelectedGender('girl');
                            showToast('👧 已切換為女寶生長曲線');
                          }
                        }}
                        className={`px-2 py-1 rounded-lg font-bold transition-all ${selectedGender === 'girl' ? 'bg-pink-500 text-white' : 'text-slate-600'}`}
                      >
                        女
                      </button>
                    </div>
                  </div>
                </div>

                <PretermGrowthChart
                  metric={selectedMetric}
                  gender={selectedGender}
                  babyInfo={babyInfo}
                  growthHistory={growthHistory}
                  onAddGrowthRecord={handleAddGrowthRecord}
                  onUpdateGrowthRecord={handleUpdateGrowthRecord}
                  onDeleteGrowthRecord={handleDeleteGrowthRecord}
                  onToggleGrowthRecordPlot={handleToggleGrowthRecordPlot}
                  showPercentiles={showPercentiles}
                  setShowPercentiles={setShowPercentiles}
                  showZeroBaseline={showZeroBaseline}
                  setShowZeroBaseline={setShowZeroBaseline}
                  useChronoAxis={useChronoAxis}
                  setUseChronoAxis={setUseChronoAxis}
                  showToast={showToast}
                  requestUnsavedChangeConfirmation={requestUnsavedChangeConfirmation}
                />

                <div className="space-y-2 pt-2 border-t">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-xs text-slate-700">矯正月齡發展里程碑檢核</h4>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={handleRestoreDefaultMilestones}
                        className="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-bold flex items-center gap-1"
                      >
                        <Icon name="refresh" className="w-3 h-3" />
                        還原預設項目
                      </button>
                      <button
                        onClick={() => openMilestoneEditor()}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold flex items-center gap-1"
                      >
                        <Icon name="plus" className="w-3 h-3" />
                        新增發展里程碑
                      </button>
                    </div>
                  </div>
                  {milestones.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => {
                        const nextDone = !m.done;
                        setMilestones(milestones.map(item => item.id === m.id ? { ...item, done: nextDone } : item));
                        showToast(nextDone ? '✅ 已完成發展里程碑' : '↩️ 已取消完成發展里程碑');
                      }}
                      className="p-3 rounded-xl border flex items-center gap-2 cursor-pointer hover:bg-amber-50/50 transition-colors bg-white"
                    >
                      <input type="checkbox" checked={m.done} readOnly className="w-4 h-4 accent-amber-500 rounded" />
                      <span className={`text-xs font-medium flex-1 min-w-0 ${m.done ? 'line-through text-slate-400' : 'text-slate-700'}`}>{m.text}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={(event) => { event.stopPropagation(); openMilestoneEditor(m); }}
                          className="px-2 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-bold"
                        >
                          編輯
                        </button>
                        <button
                          onClick={(event) => { event.stopPropagation(); handleDeleteMilestone(m.id); }}
                          className="px-2 py-1 rounded-md bg-red-50 hover:bg-red-100 text-red-700 text-[10px] font-bold"
                        >
                          刪除
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 3: Care Logs */}
            {activeTab === 'care' && (
              <div className="space-y-3">
                <div className="flex gap-2" role="tablist" aria-label="照護日誌與行事曆">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={careTabView === 'journal'}
                    onClick={() => setCareTabView('journal')}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors ${careTabView === 'journal' ? 'bg-amber-500 text-white' : 'bg-white border text-slate-600 hover:bg-amber-50'}`}
                  >
                    🍼 照護日誌
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={careTabView === 'calendar'}
                    onClick={() => setCareTabView('calendar')}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors ${careTabView === 'calendar' ? 'bg-amber-500 text-white' : 'bg-white border text-slate-600 hover:bg-amber-50'}`}
                  >
                    🗓️ 照護行事曆
                  </button>
                </div>
                {careTabView === 'calendar' ? (
                  <div className={`p-4 rounded-2xl border space-y-4 ${cardBg}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-base">🗓️ 照護行事曆</h3>
                        <p className="text-xs text-slate-500 mt-1">整理回診、疫苗與療育安排；已設定的照護提醒也會顯示在這裡。</p>
                      </div>
                      <button
                        type="button"
                        onClick={openCalendarEventForm}
                        className="shrink-0 px-3 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600"
                      >
                        新增安排
                      </button>
                    </div>

                    {showCalendarEventForm && (
                      <form onSubmit={handleAddCalendarEvent} className="p-3 rounded-xl border border-amber-200 bg-amber-50/50 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <label className="text-xs font-bold text-slate-600">
                            安排名稱
                            <input
                              type="text"
                              value={calendarEventDraft.title}
                              onChange={event => updateCalendarEventDraft('title', event.target.value)}
                              maxLength={80}
                              required
                              placeholder="例如：早療評估、回診"
                              list="care-calendar-event-name-suggestions"
                              className="w-full mt-1 p-2 border rounded-lg text-xs bg-white"
                            />
                            <datalist id="care-calendar-event-name-suggestions">
                              {careCalendarNameSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                            </datalist>
                          </label>
                          <label className="text-xs font-bold text-slate-600">
                            類別
                            <select
                              value={calendarEventDraft.category}
                              onChange={event => updateCalendarEventDraft('category', event.target.value)}
                              className="w-full mt-1 p-2 border rounded-lg text-xs bg-white"
                            >
                              {Object.entries(CARE_CALENDAR_EVENT_TYPES).map(([value, label]) => (
                                <option key={value} value={value}>{label}</option>
                              ))}
                            </select>
                          </label>
                          <label className="text-xs font-bold text-slate-600">
                            日期
                            <input
                              type="date"
                              value={calendarEventDraft.date}
                              onChange={event => updateCalendarEventDraft('date', event.target.value)}
                              required
                              className="w-full mt-1 p-2 border rounded-lg text-xs bg-white"
                            />
                          </label>
                          <div className="text-xs font-bold text-slate-600">
                            <div className="flex items-center justify-between">
                              <span>時間（選填，24 小時制）</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setCalendarEventDraft(previous => ({
                                    ...previous,
                                    date: getLocalDateInputValue(),
                                    time: getLocalTimeInputValue()
                                  }));
                                  setHasUnsavedCalendarEventChanges(true);
                                }}
                                className="text-amber-600 hover:text-amber-800 font-bold"
                              >
                                設為現在
                              </button>
                            </div>
                            <input
                              type="text"
                              inputMode="numeric"
                              placeholder="HH:mm"
                              maxLength={5}
                              pattern="(?:[01][0-9]|2[0-3]):[0-5][0-9]"
                              title="請輸入 24 小時制時間，例如 15:38"
                              value={calendarEventDraft.time}
                              onChange={event => updateCalendarEventDraft('time', event.target.value)}
                              className="w-full mt-1 p-2 border rounded-lg text-xs bg-white"
                            />
                          </div>
                        </div>
                        <label className="block text-xs font-bold text-slate-600">
                          備註（選填）
                          <textarea
                            value={calendarEventDraft.notes}
                            onChange={event => updateCalendarEventDraft('notes', event.target.value)}
                            maxLength={500}
                            rows={2}
                            className="w-full mt-1 p-2 border rounded-lg text-xs bg-white resize-y"
                          />
                        </label>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={handleRequestCloseCalendarEventForm}
                            className="px-3 py-1.5 border rounded-lg text-xs font-bold text-slate-600"
                          >
                            取消
                          </button>
                          <button
                            type="submit"
                            className="px-3 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-bold hover:bg-amber-600"
                          >
                            {editingCalendarEventId === null ? '儲存安排' : '更新安排'}
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="flex gap-2">
                      <button
                        type="button"
                        aria-pressed={careCalendarDisplay === 'upcoming'}
                        onClick={() => setCareCalendarDisplay('upcoming')}
                        className={`px-3 py-2 rounded-xl text-xs font-bold ${careCalendarDisplay === 'upcoming' ? 'bg-amber-100 text-amber-800' : 'bg-white border text-slate-600'}`}
                      >
                        近期安排
                      </button>
                      <button
                        type="button"
                        aria-pressed={careCalendarDisplay === 'month'}
                        onClick={() => setCareCalendarDisplay('month')}
                        className={`px-3 py-2 rounded-xl text-xs font-bold ${careCalendarDisplay === 'month' ? 'bg-amber-100 text-amber-800' : 'bg-white border text-slate-600'}`}
                      >
                        月曆
                      </button>
                    </div>

                    {careCalendarDisplay === 'upcoming' ? (
                      <div className="space-y-2" aria-label="近期安排清單">
                        {upcomingCareCalendarItems.length === 0 ? (
                          <div className="p-5 text-center text-xs text-slate-400 border rounded-xl bg-slate-50">
                            近期沒有安排或照護提醒。可新增回診、疫苗或療育安排。
                          </div>
                        ) : upcomingCareCalendarItems.map(item => (
                          <div key={item.itemId} className="flex items-center justify-between gap-3 rounded-xl border bg-white p-3">
                            <button
                              type="button"
                              onClick={() => handleSelectCalendarDate(item.date)}
                              className="min-w-0 flex-1 text-left"
                            >
                              <span className="text-[10px] font-bold text-amber-700">{item.typeLabel}</span>
                              <span className="block truncate text-sm font-semibold text-slate-700">{item.title}</span>
                              <span className="text-xs text-slate-500">
                                {new Date(`${item.date}T00:00:00`).toLocaleDateString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit' })}
                                {item.time ? ` · ${item.time}` : ''}
                                {item.repeatIntervalMinutes ? ' · 重複提醒' : ''}
                              </span>
                              {item.notes && <span className="block whitespace-pre-wrap text-xs text-slate-500">{item.notes}</span>}
                            </button>
                            {item.itemType === 'event' && (
                              <div className="flex shrink-0 gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleEditCalendarEvent(item)}
                                  className="px-2 py-1 text-xs font-bold text-amber-700 hover:bg-amber-50 rounded-lg"
                                  aria-label={`編輯安排：${item.title}`}
                                >
                                  編輯
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCalendarEvent(item)}
                                  className="px-2 py-1 text-xs font-bold text-red-600 hover:bg-slate-50 rounded-lg"
                                  aria-label={`刪除安排：${item.title}`}
                                >
                                  刪除
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleChangeCalendarMonth(-1)}
                            className="px-3 py-2 rounded-lg border text-xs font-bold text-slate-600"
                            aria-label="上一個月"
                          >
                            上個月
                          </button>
                          <div className="text-center">
                            <h4 className="font-bold text-sm text-slate-700">
                              {calendarMonth.toLocaleDateString('zh-TW', { year: 'numeric', month: 'long' })}
                            </h4>
                            <button
                              type="button"
                              onClick={() => handleSelectCalendarDate(formatCalendarDateValue(new Date()))}
                              className="mt-1 px-2 py-1 rounded-lg border text-[11px] font-bold text-amber-700 hover:bg-amber-50"
                            >
                              今天
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleChangeCalendarMonth(1)}
                            className="px-3 py-2 rounded-lg border text-xs font-bold text-slate-600"
                            aria-label="下一個月"
                          >
                            下個月
                          </button>
                        </div>
                        <div className="grid gap-1 text-center text-[11px] font-bold text-slate-500" style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
                          {['日', '一', '二', '三', '四', '五', '六'].map(day => <span key={day}>{day}</span>)}
                        </div>
                        <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
                          {calendarMonthDays.map(day => {
                            const itemCount = careCalendarItems.filter(item => item.date === day.value).length;
                            return (
                              <button
                                key={day.value}
                                type="button"
                                aria-label={`${day.value}${itemCount ? `，${itemCount} 項安排` : ''}`}
                                aria-pressed={selectedCalendarDate === day.value}
                                onClick={() => handleSelectCalendarDate(day.value)}
                                className={`h-12 rounded-lg border p-1 text-xs ${selectedCalendarDate === day.value ? 'bg-amber-500 text-white border-amber-500' : day.isCurrentMonth ? 'bg-white text-slate-700' : 'bg-slate-50 text-slate-400'}`}
                              >
                                <span className="block">{day.date.getDate()}</span>
                                {itemCount > 0 && <span className="block text-[9px]">{itemCount} 項</span>}
                              </button>
                            );
                          })}
                        </div>
                        <div className="space-y-2 border-t pt-3">
                          <h4 className="text-xs font-bold text-slate-700">
                            {new Date(`${selectedCalendarDate}T00:00:00`).toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' })}（{new Date(`${selectedCalendarDate}T00:00:00`).toLocaleDateString('zh-TW', { weekday: 'long' })}）
                          </h4>
                          {selectedCareCalendarItems.length === 0 ? (
                            <p className="text-xs text-slate-400">這一天沒有安排或照護提醒。</p>
                          ) : selectedCareCalendarItems.map(item => (
                            <div key={item.itemId} className="flex items-center justify-between gap-2 rounded-lg bg-white border p-2">
                              <div className="min-w-0">
                                <span className="text-[10px] font-bold text-amber-700">{item.typeLabel}{item.time ? ` · ${item.time}` : ''}</span>
                                <p className="truncate text-xs font-semibold text-slate-700">{item.title}</p>
                                {item.notes && <p className="whitespace-pre-wrap text-[11px] text-slate-500">{item.notes}</p>}
                              </div>
                              {item.itemType === 'event' && (
                                <div className="flex shrink-0 gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleEditCalendarEvent(item)}
                                    className="px-2 py-1 text-xs font-bold text-amber-700 hover:bg-amber-50 rounded-lg"
                                    aria-label={`編輯安排：${item.title}`}
                                  >
                                    編輯
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteCalendarEvent(item)}
                                    className="px-2 py-1 text-xs font-bold text-red-600 hover:bg-slate-50 rounded-lg"
                                    aria-label={`刪除安排：${item.title}`}
                                  >
                                    刪除
                                  </button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <p className="text-[11px] text-slate-400">行事曆安排儲存在此裝置，並會納入備份與還原；照護提醒仍沿用原有提醒設定。</p>
                  </div>
                ) : (
                  <>
                <div className="flex justify-between items-center mb-1">
                  <h3 className="font-bold text-sm">🍼 照護日誌</h3>
                  <button
                    onClick={() => {
                      setEditingLogId(null);
                      setNewLogDate(getLocalDateInputValue());
                      setNewLogTime(getLocalTimeInputValue());
                      setNewLogType('feeding');
                      setNewLogDetail('');
                      setNewLogNotes('');
                      setNewLogMilkType('');
                      setNewLogCustomMilkType('');
                      setNewLogFeedingMethod('');
                      setNewLogCustomFeedingMethod('');
                      setNewLogAmount('');
                      setNewLogTemperature('');
                      setNewLogTemperatureMethod('');
                      setNewLogTemperatureMethodCustom('');
                      setMedicationForm({ medicineName: '', dose: '', doseUnit: 'mg', customDoseUnit: '', route: '口服', customRoute: '' });
                      setNutritionForm({ nutritionName: '', dose: '', doseUnit: 'mg', customDoseUnit: '', route: '口服', customRoute: '' });
                      setShowAddLogModal(true);
                    }}
                    className="px-3 py-1 bg-amber-500 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm"
                  >
                    <Icon name="plus" className="w-3.5 h-3.5" />
                    新增紀錄
                  </button>
                </div>
                <div className={`p-3 rounded-xl border space-y-2 ${cardBg}`}>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <label className="text-[11px] font-bold text-slate-600">
                      開始日期
                      <input
                        type="date"
                        value={careLogStartDate}
                        onChange={(e) => setCareLogStartDate(e.target.value)}
                        className="w-full mt-1 p-2 border rounded-lg text-xs bg-white"
                      />
                    </label>
                    <label className="text-[11px] font-bold text-slate-600">
                      結束日期
                      <input
                        type="date"
                        value={careLogEndDate}
                        onChange={(e) => setCareLogEndDate(e.target.value)}
                        className="w-full mt-1 p-2 border rounded-lg text-xs bg-white"
                      />
                    </label>
                    <label className="text-[11px] font-bold text-slate-600">
                      類別
                      <select
                        value={careLogCategory}
                        onChange={(e) => setCareLogCategory(e.target.value)}
                        className="w-full mt-1 p-2 border rounded-lg text-xs bg-white"
                      >
                        <option value="all">📋 全部類別</option>
                        {Object.entries(careLogTypeLabels).map(([type, label]) => (
                          <option key={type} value={type}>{careLogTypeIcons[type]} {label}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const today = getLocalDateInputValue();
                        setCareLogStartDate(today);
                        setCareLogEndDate(today);
                      }}
                      className="px-2.5 py-1 rounded-lg border text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                    >
                      今天
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const endDate = new Date();
                        const startDate = new Date(endDate);
                        startDate.setDate(startDate.getDate() - 6);
                        const formatDate = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                        setCareLogStartDate(formatDate(startDate));
                        setCareLogEndDate(formatDate(endDate));
                      }}
                      className="px-2.5 py-1 rounded-lg border text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                    >
                      最近 7 天
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCareLogStartDate('');
                        setCareLogEndDate('');
                        setCareLogCategory('all');
                      }}
                      className="px-2.5 py-1 rounded-lg border text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                    >
                      顯示全部
                    </button>
                    <span className="text-[11px] text-slate-500 sm:ml-auto" role="status" aria-live="polite">
                      {isCareLogDateRangeInvalid ? '開始日期不能晚於結束日期' : `顯示 ${filteredCareLogs.length} / ${logs.length} 筆`}
                    </span>
                  </div>
                </div>
                {logs.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 border rounded-2xl bg-slate-50/50">
                    尚無紀錄，點擊「+ 新增紀錄」開始記錄餵奶與尿布吧！
                  </div>
                ) : filteredCareLogs.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 border rounded-2xl bg-slate-50/50">
                    沒有符合篩選條件的照護紀錄。
                  </div>
                ) : (
                  filteredCareLogs.map((log) => {
                    const solidFoodRecord = log.type === 'solidFood' ? solidFoodLogs.find(record => (
                      record.id === log.sourceId
                      || (record.date === log.date && log.detail?.includes(record.foodName))
                    )) : null;
                    const vaccinationRecord = getVaccinationRecordForLog(log);
                    const solidFoodNotes = log.notes || solidFoodRecord?.notes;
                    const solidFoodReactions = Array.isArray(solidFoodRecord?.reactions)
                      ? solidFoodRecord.reactions.join('、')
                      : solidFoodRecord?.reactions || '';
                    const vaccinationSideEffects = Array.isArray(vaccinationRecord?.sideEffects)
                      ? vaccinationRecord.sideEffects.join('、')
                      : vaccinationRecord?.sideEffects || '';
                    const vaccinationNotes = log.notes || vaccinationRecord?.notes;
                    const careLogAmount = formatCareLogAmount(log);
                    const temperatureMethod = log.type === 'temperature' ? formatCareLogTemperatureMethod(log) : '';
                    return (
                    <div key={log.id} className={`p-3 rounded-xl border flex justify-between items-start gap-2 ${cardBg}`}>
                      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-amber-600">{log.date || '未設定日期'} {log.time}</span>
                          <span className="inline-flex items-center gap-1 text-xs font-medium">
                            <span aria-hidden="true">{careLogTypeIcons[log.type]}</span>
                            {log.type === 'feeding' && log.detail === '瓶餵母乳/配方奶' ? '' : formatCareLogDetail(log)}
                          </span>
                          {temperatureMethod && (
                            <span className="text-xs text-slate-500">{temperatureMethod}</span>
                          )}
                          {log.type === 'medication' && log.medicationRoute && (
                            <span className="text-xs text-slate-500">用藥方式：{log.medicationRoute}</span>
                          )}
                          {log.type === 'nutrition' && log.nutritionRoute && (
                            <span className="text-xs text-slate-500">使用方式：{log.nutritionRoute}</span>
                          )}
                        </div>
                        {solidFoodRecord && (
                          <div className="space-y-0.5 text-xs text-slate-500">
                            {solidFoodRecord.allergySeverity === 'mild' && <p>過敏等級：輕微</p>}
                            {solidFoodRecord.allergySeverity === 'severe' && <p>過敏等級：嚴重</p>}
                            {solidFoodReactions && <p>反應：{solidFoodReactions}</p>}
                            {solidFoodNotes && <p className="whitespace-pre-wrap">備註：{solidFoodNotes}</p>}
                          </div>
                        )}
                        {(vaccinationRecord || (log.type === 'vaccination' && log.notes)) && (
                          <div className="space-y-0.5 text-xs text-slate-500">
                            {vaccinationRecord?.location && <p>接種地點：{vaccinationRecord.location}</p>}
                            {vaccinationSideEffects && <p>副作用：{vaccinationSideEffects}</p>}
                            {vaccinationNotes && <p className="whitespace-pre-wrap">備註：{vaccinationNotes}</p>}
                          </div>
                        )}
                        {log.type !== 'solidFood' && log.type !== 'vaccination' && log.notes && <p className="text-xs text-slate-500 whitespace-pre-wrap">{log.notes}</p>}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {careLogAmount && <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded">{careLogAmount}</span>}
                        <button
                          type="button"
                          onClick={() => handleStartEditLog(log)}
                          className="text-amber-600 hover:text-amber-800 font-bold text-xs"
                          title="編輯這筆照護紀錄"
                        >
                          編輯
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLog(log.id)}
                          className="text-slate-400 hover:text-red-500 font-bold text-xs"
                          title="刪除這筆照護紀錄"
                        >
                          刪除
                        </button>
                      </div>
                    </div>
                    );
                  })
                )}
                  </>
                )}
              </div>
            )}

            {/* Tab 4: Doctor Notes */}
            {activeTab === 'doctor' && (
              <div className={`p-4 rounded-2xl border space-y-4 ${cardBg}`}>
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-base flex items-center gap-2 whitespace-nowrap">
                    🏥 <span>門診提問與看診備忘</span>
                  </h3>
                </div>
                <div className="p-3 rounded-xl border border-amber-200 bg-amber-50/50 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <h4 className="font-bold text-xs text-slate-700">看診摘要</h4>
                      <p className="text-[11px] text-slate-500">整理近期狀況、變化及想與醫師討論的重點。</p>
                    </div>
                    {!isEditingDoctorVisitSummary && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={handleStartEditDoctorVisitSummary}
                          className="text-amber-600 hover:text-amber-800 font-bold text-xs"
                        >
                          {doctorVisitSummary.trim() ? '編輯' : '新增看診摘要'}
                        </button>
                        {doctorVisitSummary.trim() && (
                          <button
                            type="button"
                            onClick={handleDeleteDoctorVisitSummary}
                            className="text-slate-400 hover:text-red-500 font-bold text-xs"
                          >
                            刪除
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  {isEditingDoctorVisitSummary ? (
                    <>
                      <textarea
                        id="doctor-visit-summary"
                        value={doctorVisitSummaryDraft}
                        onChange={(e) => setDoctorVisitSummaryDraft(e.target.value)}
                        placeholder="寫下本次看診想說明的重點..."
                        rows={4}
                        className="w-full p-2.5 border rounded-xl text-xs resize-y bg-white"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={handleCancelEditDoctorVisitSummary}
                          className="px-3 py-1.5 border rounded-lg text-xs font-bold text-slate-600"
                        >
                          取消
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveDoctorVisitSummary}
                          disabled={!doctorVisitSummaryDraft.trim()}
                          className="px-3 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-bold disabled:opacity-50"
                        >
                          儲存
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className={`text-xs whitespace-pre-wrap ${doctorVisitSummary.trim() ? 'text-slate-700' : 'text-slate-400'}`}>
                      {doctorVisitSummary.trim() || '尚未填寫'}
                    </p>
                  )}
                </div>
                <form onSubmit={handleAddDoctorNote} className="p-3 rounded-xl border border-amber-200 bg-white space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <div className="flex flex-wrap items-center justify-between">
                        <label htmlFor="doctor-note-date" className="font-bold">日期</label>
                        <button
                          type="button"
                          onClick={() => {
                            setDoctorNoteDate(getLocalDateInputValue());
                            setDoctorNoteTime(getLocalTimeInputValue());
                          }}
                          className="text-amber-600 hover:text-amber-800 font-bold"
                          title="將日期與時間更新為目前時間，儲存後才會套用"
                        >
                          設為現在
                        </button>
                      </div>
                      <input
                        id="doctor-note-date"
                        type="date"
                        required
                        value={doctorNoteDate}
                        onChange={(e) => setDoctorNoteDate(e.target.value)}
                        className="w-full mt-1 p-2 border rounded-xl bg-white"
                      />
                    </div>
                    <label className="font-bold">
                      時間
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="例如：15:33"
                        pattern="(?:[01][0-9]|2[0-3]):[0-5][0-9]"
                        required
                        value={doctorNoteTime}
                        onChange={(e) => setDoctorNoteTime(e.target.value)}
                        className="w-full mt-1 p-2 border rounded-xl bg-white"
                      />
                    </label>
                    <label className="font-bold">
                      類別
                      <select
                        value={doctorNoteCategory}
                        onChange={(e) => setDoctorNoteCategory(e.target.value)}
                        className="w-full mt-1 p-2 border rounded-xl bg-white"
                      >
                        <option value="門診提問">門診提問</option>
                        <option value="看診備忘">看診備忘</option>
                      </select>
                    </label>
                  </div>
                  <div>
                    <label className="font-bold block mb-1">問題／備忘</label>
                    <textarea
                      rows={3}
                      value={newDoctorQuestion}
                      onChange={(e) => setNewDoctorQuestion(e.target.value)}
                      placeholder="寫下想問新生兒加護病房或主治醫師的問題..."
                      className="w-full p-2 border rounded-xl bg-white resize-y"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">醫師答覆</label>
                    <textarea
                      value={newDoctorAnswer}
                      onChange={(e) => setNewDoctorAnswer(e.target.value)}
                      placeholder="記錄醫師答覆..."
                      rows={2}
                      className="w-full p-2 border rounded-xl bg-white resize-y"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button type="submit" className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md">
                      {editingDoctorNoteId !== null ? '儲存修改' : '新增紀錄'}
                    </button>
                    {editingDoctorNoteId !== null && (
                      <button type="button" onClick={handleCancelEditDoctorNote} className="flex-1 py-2 border rounded-xl text-slate-500 font-bold">
                        取消
                      </button>
                    )}
                    {editingDoctorNoteId === null && hasDoctorNoteDraftChanges() && (
                      <button type="button" onClick={handleCancelEditDoctorNote} className="flex-1 py-2 border rounded-xl text-slate-500 font-bold">
                        清除草稿
                      </button>
                    )}
                  </div>
                </form>
                <div className="space-y-2">
                  <div className={`p-3 rounded-xl border space-y-2 ${cardBg}`}>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <label className="text-[11px] font-bold text-slate-600">
                            開始日期
                            <input
                              type="date"
                              value={doctorNoteFilterStartDate}
                              onChange={(e) => setDoctorNoteFilterStartDate(e.target.value)}
                              className="w-full mt-1 p-2 border rounded-lg text-xs bg-white"
                            />
                          </label>
                          <label className="text-[11px] font-bold text-slate-600">
                            結束日期
                            <input
                              type="date"
                              value={doctorNoteFilterEndDate}
                              onChange={(e) => setDoctorNoteFilterEndDate(e.target.value)}
                              className="w-full mt-1 p-2 border rounded-lg text-xs bg-white"
                            />
                          </label>
                          <label className="text-[11px] font-bold text-slate-600">
                            類別
                            <select
                              value={doctorNoteFilterCategory}
                              onChange={(e) => setDoctorNoteFilterCategory(e.target.value)}
                              className="w-full mt-1 p-2 border rounded-lg text-xs bg-white"
                            >
                              <option value="all">全部類別</option>
                              {doctorNoteCategories.map(category => (
                                <option key={category} value={category}>{category}</option>
                              ))}
                            </select>
                          </label>
                        </div>
                        <input
                          type="search"
                          value={doctorNoteSearchQuery}
                          onChange={(e) => setDoctorNoteSearchQuery(e.target.value)}
                          placeholder="搜尋提問或醫師答覆..."
                          className="w-full p-2 border rounded-lg text-xs bg-white"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const today = getLocalDateInputValue();
                              setDoctorNoteFilterStartDate(today);
                              setDoctorNoteFilterEndDate(today);
                            }}
                            className="px-2.5 py-1 rounded-lg border text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                          >
                            今天
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const endDate = new Date();
                              const startDate = new Date(endDate);
                              startDate.setDate(startDate.getDate() - 6);
                              const formatDate = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                              setDoctorNoteFilterStartDate(formatDate(startDate));
                              setDoctorNoteFilterEndDate(formatDate(endDate));
                            }}
                            className="px-2.5 py-1 rounded-lg border text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                          >
                            最近 7 天
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDoctorNoteFilterStartDate('');
                              setDoctorNoteFilterEndDate('');
                              setDoctorNoteFilterCategory('all');
                              setDoctorNoteSearchQuery('');
                            }}
                            className="px-2.5 py-1 rounded-lg border text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                          >
                            顯示全部
                          </button>
                          <span className="text-[11px] text-slate-500 sm:ml-auto" role="status" aria-live="polite">
                            {isDoctorNoteDateRangeInvalid ? '開始日期不能晚於結束日期' : `顯示 ${filteredDoctorNotes.length} / ${doctorNotes.length} 筆`}
                          </span>
                        </div>
                      </div>
                  {doctorNotes.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400 border rounded-xl bg-slate-50">
                      尚無看診問題備忘
                    </div>
                  ) : filteredDoctorNotes.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-400 border rounded-xl bg-slate-50">
                          沒有符合篩選條件的看診備忘。
                        </div>
                      ) : filteredDoctorNotes.map((note) => (
                      <div key={note.id} className={`p-3 border rounded-xl text-xs space-y-1 ${note.answered ? 'bg-green-50 border-green-200' : 'bg-white'}`}>
                        <div className="flex justify-between items-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${note.answered ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                            {note.category || note.tag || '門診提問'}
                          </span>
                          <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleStartEditDoctorNote(note)}
                            className="text-amber-600 hover:text-amber-800 font-bold"
                          >
                            編輯
                          </button>
                          <button
                            type="button"
                            onClick={() => setDoctorNotes(doctorNotes.map(n => n.id === note.id ? { ...n, answered: !n.answered } : n))}
                            className={note.answered ? 'text-green-600 font-bold' : 'text-slate-400 hover:text-slate-600'}
                          >
                            {note.answered ? (
                              <span className="inline-flex items-center gap-1">
                                <Icon name="check" className="w-3.5 h-3.5" />
                                醫師已解答
                              </span>
                            ) : '標記為已解答'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDoctorNote(note.id)}
                            className="text-slate-400 hover:text-red-500 font-bold"
                            title="刪除這筆看診備忘"
                          >
                            刪除
                          </button>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-400">{note.date || '未設定日期'} {format24HourTime(note.time)}</p>
                        <p className="font-medium text-slate-700">{note.question}</p>
                        {editingDoctorNoteId !== note.id && <div className="pt-2 border-t border-slate-100 space-y-1">
                          <label className="font-bold text-[11px] text-slate-500">醫師答覆</label>
                          <p className="whitespace-pre-wrap text-slate-700">{note.answer || '尚未記錄醫師答覆'}</p>
                        </div>}
                      </div>
                  ))}
                </div>
              </div>
            )}

          </main>

          {/* Printable PDF Report Element (Hidden on screen, target for html2pdf) */}
          <div id="pdf-report-content" style={{ display: 'none' }} className="box-border w-[718px] p-8 bg-white text-slate-800 space-y-6 font-sans">
            <div className="pdf-section border-b pb-4 flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-amber-700">巴掌小太陽·早產兒門診照護與生長報告</h1>
                <p className="text-xs text-slate-500 mt-1">匯出時間：{formatLocalDateTime()}</p>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-amber-800">{babyInfo.name || '小太陽'} 寶寶</span>
                <p className="text-xs text-slate-500">{babyInfo.gender === 'girl' ? '👧 女寶' : '👦 男寶'} | {ageData.correctedText}</p>
              </div>
            </div>

            <div className="pdf-section grid grid-cols-1 gap-3 text-xs bg-amber-50/50 p-4 rounded-xl border border-amber-200 sm:grid-cols-2">
              <div><b>實際出生日：</b> {babyInfo.birthDate || '未填寫'}</div>
              <div><b>預產期：</b> {babyInfo.dueDate || '未填寫'}</div>
              <div><b>出生週數：</b> {babyInfo.gestationalWeeks ? `${babyInfo.gestationalWeeks} 週` : '未填寫'}</div>
              <div><b>出生體重：</b> {babyInfo.birthWeight ? `${babyInfo.birthWeight} g` : '未填寫'}</div>
              <div><b>實際月齡：</b> {ageData.chronoText.replace(/^實際\s*/, '')}</div>
              <div className="sm:col-span-2"><b>當前體重/身長/頭圍：</b> {babyInfo.currentWeight ? `${babyInfo.currentWeight} kg` : '—'} / {babyInfo.currentHeight ? `${babyInfo.currentHeight} cm` : '—'} / {babyInfo.currentHead ? `${babyInfo.currentHead} cm` : '—'}</div>
            </div>

            <div className="pdf-section space-y-2">
              <h3 className="font-bold text-sm text-slate-800 border-b pb-1">📈 歷史測量紀錄表</h3>
              {growthHistory.length === 0 ? (
                <p className="text-xs text-slate-400">尚無測量紀錄</p>
              ) : (
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b">
                      <th className="p-2 border-b">日期／時間</th>
                      <th className="p-2 border-b">體重 (kg)</th>
                      <th className="p-2 border-b">身長 (cm)</th>
                      <th className="p-2 border-b">頭圍 (cm)</th>
                      <th className="p-2 border-b">備註</th>
                    </tr>
                  </thead>
                  <tbody>
                    {growthHistory.map((rec) => (
                      <tr key={rec.id} className="border-b">
                        <td className="p-2">{rec.date}{rec.time ? ` ${rec.time}` : ''}</td>
                        <td className="p-2">{rec.weight || '—'}</td>
                        <td className="p-2">{rec.height || '—'}</td>
                        <td className="p-2">{rec.head || '—'}</td>
                        <td className="p-2 whitespace-pre-wrap">{rec.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="pdf-section space-y-2">
              <h3 className="font-bold text-sm text-slate-800 border-b pb-1">照護日誌</h3>
              {logs.length === 0 ? (
                <p className="text-xs text-slate-400">尚無照護日誌</p>
              ) : (
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b">
                      <th className="p-2 border-b">日期</th>
                      <th className="p-2 border-b">時間</th>
                      <th className="p-2 border-b">類型</th>
                      <th className="p-2 border-b">內容</th>
                      <th className="p-2 border-b">數量</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map(log => (
                      <tr key={log.id} className="border-b">
                        <td className="p-2">{log.date || '未設定日期'}</td>
                        <td className="p-2">{format24HourTime(log.time) || '—'}</td>
                        <td className="p-2">{careLogTypeLabels[log.type] || log.type || '其他'}</td>
                        <td className="p-2 whitespace-pre-wrap">{[formatCareLogDetail(log), formatCareLogSupplement(log)].filter(Boolean).join('\n')}</td>
                        <td className="p-2">{formatCareLogAmount(log) || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="pdf-section space-y-2">
              <h3 className="font-bold text-sm text-slate-800 border-b pb-1">看診摘要</h3>
              <p className={`text-xs whitespace-pre-wrap ${doctorVisitSummary.trim() ? 'text-slate-700' : 'text-slate-400'}`}>
                {doctorVisitSummary.trim() || '尚未填寫'}
              </p>
            </div>

            <div className="pdf-section space-y-2">
              <h3 className="font-bold text-sm text-slate-800 border-b pb-1">🏥 門診提問與看診備忘</h3>
              {doctorNotes.length === 0 ? (
                <p className="text-xs text-slate-400">無門診提問紀錄</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {doctorNotes.map(n => (
                    <li key={n.id} className="pdf-item p-2 bg-slate-50 border rounded-lg space-y-1">
                      <span>• {n.date || '未設定日期'} {format24HourTime(n.time)}｜{n.category || n.tag || '門診提問'}｜{n.question}</span>
                      {n.answer && <span className="text-slate-600 whitespace-pre-wrap">醫師答覆：{n.answer}</span>}
                      <span className={`font-bold text-[10px] px-2 py-0.5 rounded ${n.answered ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                        {n.answered ? '醫師解答' : '門診提問'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pdf-section space-y-2">
              <h3 className="font-bold text-sm text-slate-800 border-b pb-1">📝 筆記本</h3>
              {notes.length === 0 ? (
                <p className="text-xs text-slate-400">無筆記紀錄</p>
              ) : (
                <div className="space-y-2 text-xs">
                  {notes.map(n => (
                    <div key={n.id} className="pdf-item p-2.5 bg-slate-50 border rounded-lg space-y-1">
                      <div className="font-bold text-amber-800">{n.category} {n.title} <span className="text-[10px] font-normal text-slate-400">({n.createdAt})</span></div>
                      {n.content && <p className="text-slate-600 whitespace-pre-wrap">{n.content}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pdf-footer text-center text-[10px] text-slate-500 pt-6 pb-4 border-t">
              本報告由「巴掌小太陽 · 早產兒照護小幫手」自動生成，僅供看診時輔助醫療團隊參考。
            </div>
          </div>

          {/* Edit Baby Profile Modal */}
          {showEditProfileModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="w-full max-w-sm p-5 rounded-2xl border shadow-xl bg-white space-y-3">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-bold text-sm text-amber-700">寶寶基本資料</h3>
                  <button onClick={() => setShowEditProfileModal(false)} className="text-slate-400 hover:text-slate-600">
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>
                <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold block mb-1">寶寶姓名</label>
                    <input
                      type="text"
                      placeholder="例如：小太陽"
                      value={editFormData.name}
                      onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                      className="w-full p-2 border rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <label className="font-bold block mb-1">生理性別</label>
                      <select
                        value={editFormData.gender}
                        onChange={(e) => setEditFormData({ ...editFormData, gender: e.target.value })}
                        className="w-full p-2 border rounded-xl bg-white"
                      >
                        <option value="boy">👦 男寶</option>
                        <option value="girl">👧 女寶</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold block mb-1">出生週數(週)</label>
                      <input
                        type="number"
                        placeholder="例如：30"
                        value={editFormData.gestationalWeeks}
                        onChange={(e) => setEditFormData({ ...editFormData, gestationalWeeks: e.target.value })}
                        className="w-full p-2 border rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" style={{ gridColumn: '1 / -1', alignItems: 'end' }}>
                      <div>
                        <label className="font-bold block mb-1">實際出生日期</label>
                        <input
                          type="date"
                          value={editFormData.birthDate}
                          onChange={(e) => setEditFormData({ ...editFormData, birthDate: e.target.value })}
                          className="w-full p-2 border rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="font-bold block mb-1">預產期 (算矯正月齡)</label>
                        <input
                          type="date"
                          value={editFormData.dueDate}
                          onChange={(e) => setEditFormData({ ...editFormData, dueDate: e.target.value })}
                          className="w-full p-2 border rounded-xl"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <div>
                      <label className="font-bold block mb-1">出生體重(g)</label>
                      <input
                        type="number"
                        step="1"
                        placeholder="1450"
                        value={editFormData.birthWeight}
                        onChange={(e) => setEditFormData({ ...editFormData, birthWeight: e.target.value })}
                        className="w-full p-2 border rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">最新體重(kg)</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="3.2"
                        value={editFormData.currentWeight}
                        onChange={(e) => setEditFormData({ ...editFormData, currentWeight: e.target.value })}
                        className="w-full p-2 border rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">身長(cm)</label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="48"
                        value={editFormData.currentHeight}
                        onChange={(e) => setEditFormData({ ...editFormData, currentHeight: e.target.value })}
                        className="w-full p-2 border rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">頭圍(cm)</label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="34"
                        value={editFormData.currentHead}
                        onChange={(e) => setEditFormData({ ...editFormData, currentHead: e.target.value })}
                        className="w-full p-2 border rounded-xl"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="font-bold block mb-1">目前設定的每日目標總奶量 (ml)</label>
                    <input
                      type="number"
                      placeholder="例如：450"
                      value={editFormData.targetDailyMilk}
                      onChange={(e) => setEditFormData({ ...editFormData, targetDailyMilk: e.target.value })}
                      className="w-full p-2 border rounded-xl"
                    />
                  </div>
                  <div className="border-t pt-3 space-y-2">
                    <div className="font-bold text-slate-700">跨裝置轉移</div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileTransferError('');
                        setProfileTransferMode('menu');
                      }}
                      className="w-full py-2 text-xs border rounded-xl text-amber-700 font-bold"
                    >
                      🔐 透過 QR Code 轉移基本資料
                    </button>
                    <p className="text-[11px] text-slate-500">
                      僅轉移寶寶基本資料，不會變更此裝置的生長與照護紀錄。
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button type="button" onClick={() => setShowEditProfileModal(false)} className="flex-1 py-2 text-xs border rounded-xl text-slate-500 font-bold">取消</button>
                    <button type="submit" className="flex-1 py-2 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md">儲存設定</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {profileTransferMode && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="w-full max-w-sm p-5 rounded-2xl border shadow-xl bg-white space-y-3 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-bold text-sm text-amber-700">加密轉移寶寶基本資料</h3>
                  <button
                    type="button"
                    onClick={() => setProfileTransferMode('')}
                    aria-label="關閉資料轉移"
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>
                {profileTransferMode === 'menu' && (
                  <div className="space-y-2 text-xs">
                    <p className="text-slate-600">
                      資料只在兩台裝置的畫面間傳遞，不會上傳。QR Code 內容經加密，掃描後仍須輸入轉移碼。
                    </p>
                    <button
                      type="button"
                      onClick={handleGenerateProfileTransferQr}
                      className="w-full py-2 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md"
                    >
                      產生轉出 QR Code
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileTransferError('');
                        setProfileTransferMode('scan');
                      }}
                      className="w-full py-2 text-xs border rounded-xl text-amber-700 font-bold"
                    >
                      掃描 QR Code 匯入
                    </button>
                  </div>
                )}
                {profileTransferMode === 'export' && (
                  <div className="space-y-2 text-xs text-center">
                    {!profileTransferShowCode && (
                      <>
                        <p className="text-slate-600">QR Code 與轉移碼 10 分鐘內有效。先在新裝置掃描，再回到這裡查看轉移碼。</p>
                        <img
                          src={profileTransferQr}
                          alt="加密的寶寶基本資料 QR Code"
                          className="w-full"
                          style={{ maxWidth: '260px', display: 'block', margin: '0 auto' }}
                        />
                        <p className={profileTransferExpired ? 'font-bold text-amber-700' : 'text-slate-600'}>
                          {profileTransferCountdown}
                        </p>
                        <button
                          type="button"
                          onClick={handleDownloadProfileTransferQr}
                          className="w-full py-2 text-xs border rounded-xl text-amber-700 font-bold"
                        >
                          下載 QR Code
                        </button>
                        <button
                          type="button"
                          onClick={() => setProfileTransferShowCode(true)}
                          className="w-full py-2 text-xs border rounded-xl text-amber-700 font-bold"
                        >
                          顯示轉移碼
                        </button>
                      </>
                    )}
                    {profileTransferShowCode && (
                      <>
                        <p className="text-slate-600">請在新裝置輸入此轉移碼；不要與 QR Code 一起公開分享。</p>
                        <p className="font-bold text-amber-800" style={{ letterSpacing: '0.12em', wordBreak: 'break-all' }}>
                          {profileTransferCode.match(/.{1,4}/g).join('-')}
                        </p>
                        <p className={profileTransferExpired ? 'font-bold text-amber-700' : 'text-slate-600'}>
                          {profileTransferCountdown}
                        </p>
                        <button
                          type="button"
                          onClick={() => setProfileTransferShowCode(false)}
                          className="w-full py-2 text-xs border rounded-xl text-amber-700 font-bold"
                        >
                          返回 QR Code
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setProfileTransferMode('menu')}
                      className="w-full py-2 text-xs border rounded-xl text-slate-500 font-bold"
                    >
                      返回
                    </button>
                  </div>
                )}
                {profileTransferMode === 'scan' && (
                  <div className="space-y-2 text-xs">
                    <p className="text-slate-600">請允許相機權限，將另一台裝置的 QR Code 對準畫面。</p>
                    <video
                      ref={profileTransferVideoRef}
                      autoPlay
                      playsInline
                      className="w-full rounded-xl border bg-slate-100"
                    />
                    <label className="font-bold block">或選擇 QR Code 圖片</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfileTransferQrImage}
                      className="w-full text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setProfileTransferMode('menu')}
                      className="w-full py-2 text-xs border rounded-xl text-slate-500 font-bold"
                    >
                      返回
                    </button>
                  </div>
                )}
                {profileTransferMode === 'code' && (
                  <form onSubmit={handleDecryptProfileTransfer} className="space-y-2 text-xs">
                    <label className="font-bold block">輸入轉移碼</label>
                    <input
                      type="text"
                      autoComplete="off"
                      autoCapitalize="characters"
                      maxLength="14"
                      placeholder="例如：ABCD-EFGH-JKLM"
                      value={profileTransferInput}
                      onChange={event => setProfileTransferInput(event.target.value)}
                      className="w-full p-2 border rounded-xl"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md"
                    >
                      解鎖並預覽資料
                    </button>
                  </form>
                )}
                {profileTransferMode === 'preview' && profileTransferPreview && (
                  <div className="space-y-2 text-xs">
                    <p className="font-bold text-slate-700">請確認要匯入的寶寶資料：</p>
                    <div className="space-y-1 text-slate-600">
                      <p>姓名：{profileTransferPreview.name || '未填寫'}</p>
                      <p>性別：{profileTransferPreview.gender === 'girl' ? '女寶' : '男寶'}</p>
                      <p>出生日期：{profileTransferPreview.birthDate || '未填寫'}</p>
                      <p>預產期：{profileTransferPreview.dueDate || '未填寫'}</p>
                    </div>
                    <p className="text-amber-800">確認後只會取代此裝置的寶寶基本資料，其他紀錄保持不變。</p>
                    <button
                      type="button"
                      onClick={handleApplyProfileTransfer}
                      className="w-full py-2 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md"
                    >
                      確認匯入
                    </button>
                  </div>
                )}
                {profileTransferError && (
                  <p role="alert" className="text-xs text-red-600">{profileTransferError}</p>
                )}
              </div>
            </div>
          )}

          {/* Add Care Log Modal */}
          {showAddLogModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="w-full max-w-sm p-5 rounded-2xl border shadow-xl bg-white space-y-3 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-bold text-sm text-amber-700">{editingLogId !== null ? '編輯照護紀錄' : '新增照護日誌'}</h3>
                  <button type="button" onClick={handleRequestCancelEditLog} aria-label="關閉照護日誌" className="text-slate-400 hover:text-slate-600">
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>
                <form onSubmit={handleAddLog} className="space-y-3 text-xs">
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setNewLogType('feeding')}
                      className={`py-2 rounded-xl font-bold border transition-colors ${newLogType === 'feeding' ? 'bg-amber-500 text-white border-amber-500' : 'bg-slate-50 text-slate-600'}`}
                    >
                      🍼 餵奶
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewLogType('diaper')}
                      className={`py-2 rounded-xl font-bold border transition-colors ${newLogType === 'diaper' ? 'bg-blue-500 text-white border-blue-500' : 'bg-slate-50 text-slate-600'}`}
                    >
                      👶 尿布
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewLogType('bathing')}
                      className={`py-2 rounded-xl font-bold border transition-colors ${newLogType === 'bathing' ? 'bg-cyan-500 text-white border-cyan-500' : 'bg-slate-50 text-slate-600'}`}
                    >
                      🛁 洗澡
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewLogType('solidFood');
                        setSolidFoodForm(prev => ({ ...prev, date: newLogDate }));
                      }}
                      className={`py-2 rounded-xl font-bold border transition-colors ${newLogType === 'solidFood' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-slate-50 text-slate-600'}`}
                    >
                      🥣 副食品
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewLogType('vaccination');
                        setVaccinationForm(prev => ({ ...prev, date: newLogDate }));
                      }}
                      className={`py-2 rounded-xl font-bold border transition-colors ${newLogType === 'vaccination' ? 'bg-purple-500 text-white border-purple-500' : 'bg-slate-50 text-slate-600'}`}
                    >
                      💉 疫苗
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewLogType('temperature')}
                      className={`py-2 rounded-xl font-bold border transition-colors ${newLogType === 'temperature' ? 'bg-purple-500 text-white border-purple-500' : 'bg-slate-50 text-slate-600'}`}
                    >
                      🌡️ 體溫
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewLogType('medication')}
                      className={`py-2 rounded-xl font-bold border transition-colors ${newLogType === 'medication' ? 'bg-blue-500 text-white border-blue-500' : 'bg-slate-50 text-slate-600'}`}
                    >
                      💊 用藥
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewLogType('nutrition')}
                      className={`py-2 rounded-xl font-bold border transition-colors ${newLogType === 'nutrition' ? 'bg-blue-500 text-white border-blue-500' : 'bg-slate-50 text-slate-600'}`}
                    >
                      🧴 營養品
                    </button>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between mb-1">
                      <label className="font-bold">{newLogType === 'medication' ? '用藥日期' : newLogType === 'nutrition' ? '使用日期' : '日期'}</label>
                      <button
                        type="button"
                        onClick={() => {
                          const date = getLocalDateInputValue();
                          setNewLogDate(date);
                          setNewLogTime(getLocalTimeInputValue());
                          if (newLogType === 'solidFood') setSolidFoodForm(prev => ({ ...prev, date }));
                          if (newLogType === 'vaccination') setVaccinationForm(prev => ({ ...prev, date }));
                        }}
                        className="text-amber-600 hover:text-amber-800 font-bold"
                        title="將日期與時間更新為目前時間，儲存後才會套用"
                      >
                        設為現在
                      </button>
                    </div>
                    <input
                      type="date"
                      required
                      value={newLogDate}
                      onChange={(e) => {
                        const date = e.target.value;
                        setNewLogDate(date);
                        if (newLogType === 'solidFood') setSolidFoodForm(prev => ({ ...prev, date }));
                        if (newLogType === 'vaccination') setVaccinationForm(prev => ({ ...prev, date }));
                      }}
                      className="w-full p-2 border rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">{newLogType === 'medication' ? '用藥時間' : newLogType === 'nutrition' ? '使用時間' : '時間'}</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
                      placeholder="例如：09:14"
                      title="請輸入 24 小時制時間，例如 09:14"
                      value={newLogTime}
                      onChange={(e) => setNewLogTime(e.target.value)}
                      className="w-full p-2 border rounded-xl"
                    />
                  </div>

                  {newLogType === 'feeding' && (
                    <div>
                      <label className="font-bold block mb-1">餵奶量 (ml)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]+"
                        required
                        name="feedingAmount"
                        placeholder="例如：60"
                        defaultValue={newLogAmount}
                        onFocus={(e) => {
                          if (editingLogId !== null) e.target.select();
                        }}
                        onChange={(e) => setNewLogAmount(e.target.value !== '' && Number(e.target.value) < 0 ? '0' : e.target.value)}
                        onBlur={(e) => setNewLogAmount(e.target.value !== '' && Number(e.target.value) < 0 ? '0' : e.target.value)}
                        className="w-full p-2 border rounded-xl"
                      />
                      {editingLogId !== null && (
                        <p className="text-[10px] leading-relaxed text-slate-500 mt-1">
                          點入欄位後會自動全選原數值，直接輸入新數字；儲存前請確認欄位內容。
                        </p>
                      )}
                    </div>
                  )}

                  {newLogType === 'temperature' && (
                    <>
                      <div>
                        <label className="font-bold block mb-1">測量方式（選填）</label>
                        <div className="flex flex-wrap gap-2" role="group" aria-label="測量方式">
                          {[
                            { value: 'axillary', label: '腋溫' },
                            { value: 'ear', label: '耳溫' },
                            { value: 'forehead', label: '額溫' },
                            { value: 'custom', label: '其他（自訂）' }
                          ].map(({ value, label }) => (
                            <button
                              key={value}
                              type="button"
                              aria-pressed={newLogTemperatureMethod === value}
                              onClick={() => {
                                if (newLogTemperatureMethod === value) {
                                  setNewLogTemperatureMethod('');
                                  setNewLogTemperatureMethodCustom('');
                                  return;
                                }
                                setNewLogTemperatureMethod(value);
                                if (value !== 'custom') setNewLogTemperatureMethodCustom('');
                              }}
                              className={`px-3 py-1.5 rounded-full border font-medium transition-colors ${newLogTemperatureMethod === value ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-600 border-slate-300'}`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                        {newLogTemperatureMethod === 'custom' && (
                          <input
                            required
                            value={newLogTemperatureMethodCustom}
                            onChange={(event) => setNewLogTemperatureMethodCustom(event.target.value)}
                            list="custom-temperature-method-suggestions"
                            placeholder="輸入測量方式"
                            className="w-full mt-2 p-2 border rounded-xl"
                          />
                        )}
                        {newLogTemperatureMethod === 'custom' && (
                          <datalist id="custom-temperature-method-suggestions">
                            {customTemperatureMethodSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                          </datalist>
                        )}
                      </div>
                      <div>
                        <label className="font-bold block mb-1">體溫 (°C)</label>
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="0.1"
                          required
                          name="temperatureC"
                          placeholder="例如：36.8"
                          value={newLogTemperature}
                          onChange={(event) => setNewLogTemperature(event.target.value)}
                          className="w-full p-2 border rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="font-bold block mb-1">備註（選填）</label>
                        <textarea
                          rows={3}
                          placeholder="輸入其他備註"
                          value={newLogNotes}
                          onChange={(event) => setNewLogNotes(event.target.value)}
                          className="w-full p-2 border rounded-xl resize-y"
                        />
                      </div>
                    </>
                  )}

                  {newLogType === 'medication' && (
                    <>
                      <div>
                        <label className="font-bold block mb-1">藥名</label>
                        <input
                          type="text"
                          required
                          value={medicationForm.medicineName}
                          onChange={(event) => setMedicationForm(current => ({ ...current, medicineName: event.target.value }))}
                          placeholder="例如：維他命 D"
                          className="w-full p-2 border rounded-xl"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="font-bold block mb-1">劑量</label>
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            required
                            value={medicationForm.dose}
                            onChange={(event) => setMedicationForm(current => ({ ...current, dose: event.target.value }))}
                            placeholder="例如：0.5"
                            className="w-full p-2 border rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-1">單位</label>
                          <select
                            value={medicationForm.doseUnit}
                            onChange={(event) => setMedicationForm(current => ({
                              ...current,
                              doseUnit: event.target.value,
                              customDoseUnit: event.target.value === 'custom' ? current.customDoseUnit : ''
                            }))}
                            className="w-full p-2 border rounded-xl bg-white"
                          >
                            <option value="mg">mg（毫克）</option>
                            <option value="ml">ml（毫升）</option>
                            <option value="mcg">mcg（微克）</option>
                            <option value="IU">IU（國際單位）</option>
                            <option value="滴">滴</option>
                            <option value="custom">自訂</option>
                          </select>
                        </div>
                      </div>
                      {medicationForm.doseUnit === 'custom' && (
                        <input
                          type="text"
                          required
                          value={medicationForm.customDoseUnit}
                          onChange={(event) => setMedicationForm(current => ({ ...current, customDoseUnit: event.target.value }))}
                          placeholder="例如：支、粒"
                          className="w-full p-2 border rounded-xl"
                        />
                      )}
                      <div>
                        <label className="font-bold block mb-1">用藥方式</label>
                        <select
                          value={medicationForm.route}
                          onChange={(event) => setMedicationForm(current => ({
                            ...current,
                            route: event.target.value,
                            customRoute: event.target.value === '自訂' ? current.customRoute : ''
                          }))}
                          className="w-full p-2 border rounded-xl bg-white"
                        >
                          <option value="口服">口服</option>
                          <option value="滴劑">滴劑</option>
                          <option value="外用">外用</option>
                          <option value="吸入">吸入</option>
                          <option value="自訂">自訂</option>
                        </select>
                      </div>
                      {medicationForm.route === '自訂' && (
                        <input
                          type="text"
                          required
                          value={medicationForm.customRoute}
                          onChange={(event) => setMedicationForm(current => ({ ...current, customRoute: event.target.value }))}
                          placeholder="輸入用藥方式"
                          className="w-full p-2 border rounded-xl"
                        />
                      )}
                      <div>
                        <label className="font-bold block mb-1">備註（選填）</label>
                        <textarea
                          rows={3}
                          placeholder="輸入其他備註"
                          value={newLogNotes}
                          onChange={(event) => setNewLogNotes(event.target.value)}
                          className="w-full p-2 border rounded-xl resize-y"
                        />
                      </div>
                    </>
                  )}

                  {newLogType === 'nutrition' && (
                    <>
                      <div>
                        <label className="font-bold block mb-1">營養品名稱</label>
                        <input
                          type="text"
                          required
                          value={nutritionForm.nutritionName}
                          onChange={(event) => setNutritionForm(current => ({ ...current, nutritionName: event.target.value }))}
                          placeholder="例如：魚油、益生菌"
                          className="w-full p-2 border rounded-xl"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="font-bold block mb-1">劑量</label>
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            required
                            value={nutritionForm.dose}
                            onChange={(event) => setNutritionForm(current => ({ ...current, dose: event.target.value }))}
                            placeholder="例如：0.5"
                            className="w-full p-2 border rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-1">單位</label>
                          <select
                            value={nutritionForm.doseUnit}
                            onChange={(event) => setNutritionForm(current => ({
                              ...current,
                              doseUnit: event.target.value,
                              customDoseUnit: event.target.value === 'custom' ? current.customDoseUnit : ''
                            }))}
                            className="w-full p-2 border rounded-xl bg-white"
                          >
                            <option value="mg">mg（毫克）</option>
                            <option value="ml">ml（毫升）</option>
                            <option value="mcg">mcg（微克）</option>
                            <option value="IU">IU（國際單位）</option>
                            <option value="滴">滴</option>
                            <option value="custom">自訂</option>
                          </select>
                        </div>
                      </div>
                      {nutritionForm.doseUnit === 'custom' && (
                        <input
                          type="text"
                          required
                          value={nutritionForm.customDoseUnit}
                          onChange={(event) => setNutritionForm(current => ({ ...current, customDoseUnit: event.target.value }))}
                          placeholder="例如：支、粒"
                          className="w-full p-2 border rounded-xl"
                        />
                      )}
                      <div>
                        <label className="font-bold block mb-1">使用方式</label>
                        <select
                          value={nutritionForm.route}
                          onChange={(event) => setNutritionForm(current => ({
                            ...current,
                            route: event.target.value,
                            customRoute: event.target.value === '自訂' ? current.customRoute : ''
                          }))}
                          className="w-full p-2 border rounded-xl bg-white"
                        >
                          <option value="口服">口服</option>
                          <option value="滴劑">滴劑</option>
                          <option value="外用">外用</option>
                          <option value="吸入">吸入</option>
                          <option value="自訂">自訂</option>
                        </select>
                      </div>
                      {nutritionForm.route === '自訂' && (
                        <input
                          type="text"
                          required
                          value={nutritionForm.customRoute}
                          onChange={(event) => setNutritionForm(current => ({ ...current, customRoute: event.target.value }))}
                          placeholder="輸入使用方式"
                          className="w-full p-2 border rounded-xl"
                        />
                      )}
                      <div>
                        <label className="font-bold block mb-1">備註（選填）</label>
                        <textarea
                          rows={3}
                          placeholder="輸入其他備註"
                          value={newLogNotes}
                          onChange={(event) => setNewLogNotes(event.target.value)}
                          className="w-full p-2 border rounded-xl resize-y"
                        />
                      </div>
                    </>
                  )}

                  {newLogType === 'solidFood' && (
                    <>
                      <div>
                        <label className="font-bold block mb-1">食材名稱</label>
                        <input required list="care-log-food-name-suggestions" value={solidFoodForm.foodName} onChange={(e) => setSolidFoodForm({ ...solidFoodForm, foodName: e.target.value })} placeholder="例如：南瓜泥" className="w-full p-2 border rounded-xl" />
                        <datalist id="care-log-food-name-suggestions">
                          {foodNameSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                        </datalist>
                      </div>
                      <div>
                        <label className="font-bold block mb-1">份量 (ml/湯匙)</label>
                        <input type="number" min="0" required value={solidFoodForm.amount} onChange={(e) => setSolidFoodForm({ ...solidFoodForm, amount: e.target.value })} className="w-full p-2 border rounded-xl" />
                      </div>
                      <div>
                        <label className="font-bold block mb-1">過敏等級</label>
                        <select value={solidFoodForm.allergySeverity} onChange={(e) => setSolidFoodForm({ ...solidFoodForm, allergySeverity: e.target.value })} className="w-full p-2 border rounded-xl">
                          <option value="none">無</option>
                          <option value="mild">輕微</option>
                          <option value="severe">嚴重</option>
                        </select>
                      </div>
                      <div>
                        <label className="font-bold block mb-1">反應（以逗號分隔）</label>
                        <textarea
                          rows={2}
                          value={solidFoodForm.reactions}
                          onChange={(e) => setSolidFoodForm({ ...solidFoodForm, reactions: e.target.value })}
                          placeholder="例如：紅疹、拉肚子"
                          style={{ height: `${solidFoodReactionHeight}px` }}
                          className="w-full p-2 border rounded-xl resize-y"
                        />
                        <button
                          type="button"
                          aria-label="拖曳調整反應欄位高度"
                          title="拖曳調整高度"
                          onPointerDown={handleSolidFoodReactionResizeStart}
                          onPointerMove={handleSolidFoodReactionResizeMove}
                          onPointerUp={handleSolidFoodReactionResizeEnd}
                          onPointerCancel={handleSolidFoodReactionResizeEnd}
                          onLostPointerCapture={handleSolidFoodReactionResizeEnd}
                          onKeyDown={handleSolidFoodReactionResizeKeyDown}
                          className="w-full flex items-center justify-center py-2"
                          style={{ touchAction: 'none', minHeight: '44px', cursor: 'ns-resize' }}
                        />
                      </div>
                      <div>
                        <label className="font-bold block mb-1">備註（選填）</label>
                        <textarea
                          rows={5}
                          value={solidFoodForm.notes}
                          onChange={(e) => setSolidFoodForm({ ...solidFoodForm, notes: e.target.value })}
                          placeholder="記錄試吃情形或其他觀察..."
                          className="w-full p-2 border rounded-xl resize-y"
                        />
                      </div>
                    </>
                  )}

                  {newLogType === 'vaccination' && (
                    <>
                      <div>
                        <label className="font-bold block mb-1">疫苗名稱</label>
                        <input required list="care-log-vaccine-name-suggestions" value={vaccinationForm.vaccineName} onChange={(e) => setVaccinationForm({ ...vaccinationForm, vaccineName: e.target.value })} placeholder="例如：五合一、水痘" className="w-full p-2 border rounded-xl" />
                        <datalist id="care-log-vaccine-name-suggestions">
                          {vaccineNameSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                        </datalist>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="font-bold block mb-1">劑次</label>
                          <input type="number" min="1" required value={vaccinationForm.doseNumber} onChange={(e) => setVaccinationForm({ ...vaccinationForm, doseNumber: e.target.value })} className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold block mb-1">接種地點</label>
                          <input list="care-log-vaccination-location-suggestions" value={vaccinationForm.location} onChange={(e) => setVaccinationForm({ ...vaccinationForm, location: e.target.value })} placeholder="例如：兒科診所" className="w-full p-2 border rounded-xl" />
                          <datalist id="care-log-vaccination-location-suggestions">
                            {vaccinationLocationSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                          </datalist>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        <div>
                          <label className="font-bold block mb-1">劑量（選填）</label>
                          <input inputMode="decimal" value={vaccinationForm.dose} onChange={(e) => setVaccinationForm({ ...vaccinationForm, dose: e.target.value })} placeholder="例如：0.5" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold block mb-1">單位</label>
                          <div className="grid grid-cols-2 gap-2">
                            {vaccinationDoseUnitOptions.map(unit => (
                              <button
                                key={unit.value}
                                type="button"
                                onClick={() => setVaccinationForm({ ...vaccinationForm, doseUnit: unit.value })}
                                aria-pressed={vaccinationForm.doseUnit === unit.value}
                                className={`min-w-0 p-2 border rounded-xl text-left whitespace-normal ${vaccinationForm.doseUnit === unit.value ? 'border-purple-400 bg-purple-50 text-purple-700' : 'border-slate-300 bg-white text-slate-700'}`}
                              >
                                {unit.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      {vaccinationForm.doseUnit === 'custom' && (
                        <div>
                          <label className="font-bold block mb-1">自訂單位</label>
                          <input list="care-log-custom-dose-unit-suggestions" value={vaccinationForm.customDoseUnit} onChange={(e) => setVaccinationForm({ ...vaccinationForm, customDoseUnit: e.target.value })} placeholder="例如：支、粒" className="w-full p-2 border rounded-xl" />
                          <datalist id="care-log-custom-dose-unit-suggestions">
                            {customDoseUnitSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                          </datalist>
                        </div>
                      )}
                      <div>
                        <label className="font-bold block mb-1">副作用（以逗號分隔）</label>
                        <textarea
                          rows={2}
                          value={vaccinationForm.sideEffects}
                          onChange={(e) => setVaccinationForm({ ...vaccinationForm, sideEffects: e.target.value })}
                          placeholder="例如：發燒、腫脹"
                          style={{ height: `${vaccinationSideEffectsHeight}px` }}
                          className="w-full p-2 border rounded-xl resize-y"
                        />
                        <button
                          type="button"
                          aria-label="拖曳調整副作用欄位高度"
                          title="拖曳調整高度"
                          onPointerDown={handleVaccinationSideEffectsResizeStart}
                          onPointerMove={handleVaccinationSideEffectsResizeMove}
                          onPointerUp={handleVaccinationSideEffectsResizeEnd}
                          onPointerCancel={handleVaccinationSideEffectsResizeEnd}
                          onLostPointerCapture={handleVaccinationSideEffectsResizeEnd}
                          onKeyDown={handleVaccinationSideEffectsResizeKeyDown}
                          className="w-full flex items-center justify-center py-2"
                          style={{ touchAction: 'none', minHeight: '44px', cursor: 'ns-resize' }}
                        />
                      </div>
                      <div>
                        <label className="font-bold block mb-1">備註（選填）</label>
                        <textarea value={vaccinationForm.notes} onChange={(e) => setVaccinationForm({ ...vaccinationForm, notes: e.target.value })} rows="2" className="w-full p-2 border rounded-xl resize-y" />
                      </div>
                    </>
                  )}

                  {newLogType === 'feeding' && (
                    <div className="space-y-2">
                      <div>
                        <label className="font-bold block mb-1">奶水種類</label>
                        <div className="flex flex-wrap gap-2" role="group" aria-label="奶水種類">
                          {['母乳', '配方奶', '混合', '自訂'].map(tag => (
                            <button
                              key={tag}
                              type="button"
                              aria-pressed={newLogMilkType === tag}
                              onClick={() => setNewLogMilkType(current => current === tag ? '' : tag)}
                              className={`px-3 py-1.5 rounded-full border font-medium transition-colors ${newLogMilkType === tag ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-600 border-slate-300'}`}
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                        {newLogMilkType === '自訂' && (
                          <input
                            required
                            value={newLogCustomMilkType}
                            onChange={(e) => setNewLogCustomMilkType(e.target.value)}
                            list="custom-milk-type-suggestions"
                            placeholder="輸入自訂奶水種類"
                            className="w-full p-2 border rounded-xl mt-2"
                          />
                        )}
                        {newLogMilkType === '自訂' && (
                          <datalist id="custom-milk-type-suggestions">
                            {customMilkTypeSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                          </datalist>
                        )}
                      </div>
                      <div>
                        <label className="font-bold block mb-1">餵養方式</label>
                        <div className="flex flex-wrap gap-2" role="group" aria-label="餵養方式">
                          {['瓶餵', '親餵', '自訂'].map(tag => (
                            <button
                              key={tag}
                              type="button"
                              aria-pressed={newLogFeedingMethod === tag}
                              onClick={() => setNewLogFeedingMethod(current => current === tag ? '' : tag)}
                              className={`px-3 py-1.5 rounded-full border font-medium transition-colors ${newLogFeedingMethod === tag ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-600 border-slate-300'}`}
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                        {newLogFeedingMethod === '自訂' && (
                          <input
                            required
                            value={newLogCustomFeedingMethod}
                            onChange={(e) => setNewLogCustomFeedingMethod(e.target.value)}
                            list="custom-feeding-method-suggestions"
                            placeholder="輸入自訂餵養方式"
                            className="w-full p-2 border rounded-xl mt-2"
                          />
                        )}
                        {newLogFeedingMethod === '自訂' && (
                          <datalist id="custom-feeding-method-suggestions">
                            {customFeedingMethodSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                          </datalist>
                        )}
                      </div>
                      <div>
                        <label className="font-bold block mb-1">細節（選填）</label>
                        <textarea
                          rows={3}
                          placeholder="輸入額外細節"
                          value={newLogDetail}
                          onChange={(e) => setNewLogDetail(e.target.value)}
                          className="w-full p-2 border rounded-xl resize-y"
                        />
                      </div>
                      <div>
                        <label className="font-bold block mb-1">備註（選填）</label>
                        <textarea
                          rows={3}
                          placeholder="輸入其他備註"
                          value={newLogNotes}
                          onChange={(e) => setNewLogNotes(e.target.value)}
                          className="w-full p-2 border rounded-xl resize-y"
                        />
                      </div>
                    </div>
                  )}

                  {(newLogType === 'diaper' || newLogType === 'bathing') && <div>
                    <label className="font-bold block mb-1">細節（選填）</label>
                    <textarea
                      rows={3}
                      placeholder={newLogType === 'bathing' ? '例如：水溫舒適 / 洗 10 分鐘' : '濕尿布 / 便便 / 量多'}
                      value={newLogDetail}
                      onChange={(e) => setNewLogDetail(e.target.value)}
                      className="w-full p-2 border rounded-xl resize-y"
                    />
                    <label className="font-bold block mb-1 mt-2">備註（選填）</label>
                    <textarea
                      rows={3}
                      placeholder="輸入其他備註"
                      value={newLogNotes}
                      onChange={(e) => setNewLogNotes(e.target.value)}
                      className="w-full p-2 border rounded-xl resize-y"
                    />
                  </div>}

                  <div className="flex flex-wrap gap-2 pt-2">
                    <button type="button" onClick={handleRequestCancelEditLog} className="flex-1 py-2 text-xs border rounded-xl text-slate-500 font-bold">取消</button>
                    <button type="submit" className="flex-1 py-2 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md">{editingLogId !== null ? '儲存修改' : '儲存紀錄'}</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {showSolidFoodModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="w-full max-w-sm p-5 rounded-2xl border shadow-xl bg-white space-y-3 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-bold text-sm text-emerald-700">🥣 新增副食品試吃紀錄</h3>
                  <button onClick={() => setShowSolidFoodModal(false)} className="text-slate-400 hover:text-slate-600">
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900">
                  <div className="font-bold mb-1">安全食材清單</div>
                  <div>{safeFoods.join('、')}</div>
                  <div className="font-bold text-rose-700 mt-2">過敏食物警示</div>
                  <div className="text-rose-700">{allergyWarningFoods.join('、')}</div>
                </div>
                <form onSubmit={handleSaveSolidFoodLog} className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold block mb-1">食材名稱</label>
                    <input required list="modal-food-name-suggestions" value={solidFoodForm.foodName} onChange={(e) => setSolidFoodForm({ ...solidFoodForm, foodName: e.target.value })} placeholder="例如：南瓜泥" className="w-full p-2 border rounded-xl" />
                    <datalist id="modal-food-name-suggestions">
                      {foodNameSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                    </datalist>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-bold block mb-1">日期</label>
                      <input type="date" required value={solidFoodForm.date} onChange={(e) => setSolidFoodForm({ ...solidFoodForm, date: e.target.value })} className="w-full p-2 border rounded-xl" />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">份量 (ml/湯匙)</label>
                      <input type="number" min="0" value={solidFoodForm.amount} onChange={(e) => setSolidFoodForm({ ...solidFoodForm, amount: e.target.value })} className="w-full p-2 border rounded-xl" />
                    </div>
                  </div>
                  <div>
                    <label className="font-bold block mb-1">過敏等級</label>
                    <select value={solidFoodForm.allergySeverity} onChange={(e) => setSolidFoodForm({ ...solidFoodForm, allergySeverity: e.target.value })} className="w-full p-2 border rounded-xl">
                      <option value="none">無</option>
                      <option value="mild">輕微</option>
                      <option value="severe">嚴重</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold block mb-1">反應（以逗號分隔）</label>
                    <textarea
                      rows={2}
                      value={solidFoodForm.reactions}
                      onChange={(e) => setSolidFoodForm({ ...solidFoodForm, reactions: e.target.value })}
                      placeholder="例如：紅疹、拉肚子"
                      style={{ height: `${solidFoodReactionHeight}px` }}
                      className="w-full p-2 border rounded-xl resize-y"
                    />
                    <button
                      type="button"
                      aria-label="拖曳調整反應欄位高度"
                      title="拖曳調整高度"
                      onPointerDown={handleSolidFoodReactionResizeStart}
                      onPointerMove={handleSolidFoodReactionResizeMove}
                      onPointerUp={handleSolidFoodReactionResizeEnd}
                      onPointerCancel={handleSolidFoodReactionResizeEnd}
                      onLostPointerCapture={handleSolidFoodReactionResizeEnd}
                      onKeyDown={handleSolidFoodReactionResizeKeyDown}
                      className="w-full flex items-center justify-center py-2"
                      style={{ touchAction: 'none', minHeight: '44px', cursor: 'ns-resize' }}
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">備註（選填）</label>
                    <textarea
                      rows={5}
                      value={solidFoodForm.notes}
                      onChange={(e) => setSolidFoodForm({ ...solidFoodForm, notes: e.target.value })}
                      placeholder="記錄試吃情形或其他觀察..."
                      className="w-full p-2 border rounded-xl resize-y"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button type="button" onClick={() => setShowSolidFoodModal(false)} className="flex-1 py-2 border rounded-xl text-slate-500 font-bold">取消</button>
                    <button type="submit" className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl">儲存紀錄</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {showVaccinationModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="w-full max-w-sm p-5 rounded-2xl border shadow-xl bg-white space-y-3 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-bold text-sm text-purple-700">💉 新增疫苗接種紀錄</h3>
                  <button onClick={() => setShowVaccinationModal(false)} className="text-slate-400 hover:text-slate-600">
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>
                <form onSubmit={handleSaveVaccinationLog} className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold block mb-1">疫苗名稱</label>
                    <input required list="modal-vaccine-name-suggestions" value={vaccinationForm.vaccineName} onChange={(e) => setVaccinationForm({ ...vaccinationForm, vaccineName: e.target.value })} placeholder="例如：五合一、水痘" className="w-full p-2 border rounded-xl" />
                    <datalist id="modal-vaccine-name-suggestions">
                      {vaccineNameSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                    </datalist>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-bold block mb-1">劑次</label>
                      <input type="number" min="1" required value={vaccinationForm.doseNumber} onChange={(e) => setVaccinationForm({ ...vaccinationForm, doseNumber: e.target.value })} className="w-full p-2 border rounded-xl" />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">接種日期</label>
                      <input type="date" required value={vaccinationForm.date} onChange={(e) => setVaccinationForm({ ...vaccinationForm, date: e.target.value })} className="w-full p-2 border rounded-xl" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <div>
                      <label className="font-bold block mb-1">劑量（選填）</label>
                      <input inputMode="decimal" value={vaccinationForm.dose} onChange={(e) => setVaccinationForm({ ...vaccinationForm, dose: e.target.value })} placeholder="例如：0.5" className="w-full p-2 border rounded-xl" />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">單位</label>
                      <div className="grid grid-cols-2 gap-2">
                        {vaccinationDoseUnitOptions.map(unit => (
                          <button
                            key={unit.value}
                            type="button"
                            onClick={() => setVaccinationForm({ ...vaccinationForm, doseUnit: unit.value })}
                            aria-pressed={vaccinationForm.doseUnit === unit.value}
                            className={`min-w-0 p-2 border rounded-xl text-left whitespace-normal ${vaccinationForm.doseUnit === unit.value ? 'border-purple-400 bg-purple-50 text-purple-700' : 'border-slate-300 bg-white text-slate-700'}`}
                          >
                            {unit.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  {vaccinationForm.doseUnit === 'custom' && (
                    <div>
                      <label className="font-bold block mb-1">自訂單位</label>
                      <input list="modal-custom-dose-unit-suggestions" value={vaccinationForm.customDoseUnit} onChange={(e) => setVaccinationForm({ ...vaccinationForm, customDoseUnit: e.target.value })} placeholder="例如：支、粒" className="w-full p-2 border rounded-xl" />
                      <datalist id="modal-custom-dose-unit-suggestions">
                        {customDoseUnitSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                      </datalist>
                    </div>
                  )}
                  <div>
                    <label className="font-bold block mb-1">接種地點</label>
                    <input list="modal-vaccination-location-suggestions" value={vaccinationForm.location} onChange={(e) => setVaccinationForm({ ...vaccinationForm, location: e.target.value })} placeholder="例如：兒科診所" className="w-full p-2 border rounded-xl" />
                    <datalist id="modal-vaccination-location-suggestions">
                      {vaccinationLocationSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                    </datalist>
                  </div>
                  <div>
                    <label className="font-bold block mb-1">副作用（以逗號分隔）</label>
                    <textarea
                      rows={2}
                      value={vaccinationForm.sideEffects}
                      onChange={(e) => setVaccinationForm({ ...vaccinationForm, sideEffects: e.target.value })}
                      placeholder="例如：發燒、腫脹"
                      style={{ height: `${vaccinationSideEffectsHeight}px` }}
                      className="w-full p-2 border rounded-xl resize-y"
                    />
                    <button
                      type="button"
                      aria-label="拖曳調整副作用欄位高度"
                      title="拖曳調整高度"
                      onPointerDown={handleVaccinationSideEffectsResizeStart}
                      onPointerMove={handleVaccinationSideEffectsResizeMove}
                      onPointerUp={handleVaccinationSideEffectsResizeEnd}
                      onPointerCancel={handleVaccinationSideEffectsResizeEnd}
                      onLostPointerCapture={handleVaccinationSideEffectsResizeEnd}
                      onKeyDown={handleVaccinationSideEffectsResizeKeyDown}
                      className="w-full flex items-center justify-center py-2"
                      style={{ touchAction: 'none', minHeight: '44px', cursor: 'ns-resize' }}
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">備註（選填）</label>
                    <textarea value={vaccinationForm.notes} onChange={(e) => setVaccinationForm({ ...vaccinationForm, notes: e.target.value })} rows="2" className="w-full p-2 border rounded-xl resize-y" />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button type="button" onClick={() => setShowVaccinationModal(false)} className="flex-1 py-2 border rounded-xl text-slate-500 font-bold">取消</button>
                    <button type="submit" className="flex-1 py-2 bg-purple-500 hover:bg-purple-600 text-white font-bold rounded-xl">儲存紀錄</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Notebook Modal */}
          {showNotesModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className={`w-full max-w-lg p-5 rounded-2xl border shadow-xl max-h-[90vh] flex flex-col ${cardBg}`}>
                <div className="flex justify-between items-center pb-3 border-b mb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-amber-100 text-amber-800 rounded-lg">
                      <Icon name="book" className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-amber-800 flex items-center gap-2">
                        筆記本
                        <span className="text-[11px] font-normal px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full">
                          筆記 {notes.length} / {NOTE_MAX_COUNT} 則
                        </span>
                      </h3>
                    </div>
                  </div>
                  <button type="button" onClick={handleCloseNotesModal} aria-label="關閉筆記本" className="text-slate-400 hover:text-slate-600 p-1">
                    <Icon name="x" className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-4 pr-1 no-scrollbar">
                  <form onSubmit={handleSaveNote} className={`p-3 rounded-xl border space-y-2.5 transition-colors ${
                    editingNoteId !== null 
                      ? 'bg-amber-100/60 border-amber-400 shadow-md ring-2 ring-amber-300' 
                      : 'bg-amber-50/70 border-amber-200'
                  }`}>
                    {editingNoteId !== null && (
                      <div className="flex flex-wrap items-center justify-between text-xs text-amber-900 font-bold bg-amber-200 px-2.5 py-1 rounded-lg">
                        <span className="flex items-center gap-1">
                          <Icon name="edit" className="w-3.5 h-3.5" />
                          正於編輯模式修改中...
                        </span>
                        <button
                          type="button"
                          onClick={handleCancelEditNote}
                          className="text-amber-800 hover:text-red-600 underline text-[11px]"
                        >
                          放棄修改
                        </button>
                      </div>
                    )}

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <div className="w-full sm:w-1/3">
                        <label htmlFor="notebook-category-select" className="block text-[11px] font-bold text-slate-600 mb-1">標籤分類</label>
                        <select
                          id="notebook-category-select"
                          value={isCustomNoteCategory ? '' : noteCategory}
                          onFocus={() => setNoteVoiceTarget('category')}
                          onChange={(e) => {
                            const value = e.target.value;
                            setIsCustomNoteCategory(value === '');
                            setNoteCategory(value);
                          }}
                          style={{ '--tw-ring-color': '#000000' }}
                          className="w-full p-2 text-xs border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                        >
                          {availableNoteCategories.filter(category => category !== '未分類').map(category => (
                            <option key={category} value={category}>{category}</option>
                          ))}
                          <option value="未分類">未分類</option>
                          <option value="">＋ 自訂分類</option>
                        </select>
                        {isCustomNoteCategory && (
                          <div className="flex items-center gap-2 mt-2">
                            <div className="flex-1 min-w-0">
                              <label className="block text-[11px] font-bold text-slate-600 mb-1 flex flex-wrap justify-between">
                                <span>自訂分類（最多 {NOTE_CATEGORY_MAX_LENGTH} 字）</span>
                                <span className="text-[10px] text-slate-400">{noteCategory.length}/{NOTE_CATEGORY_MAX_LENGTH}</span>
                              </label>
                              <input
                                ref={noteCategoryInputRef}
                                type="text"
                                maxLength={NOTE_CATEGORY_MAX_LENGTH}
                                list="notebook-note-category-suggestions"
                                autoComplete="off"
                                value={noteCategory}
                                onFocus={() => setNoteVoiceTarget('category')}
                                onChange={(e) => {
                                  setNoteCategory(e.target.value);
                                }}
                                placeholder="請輸入分類名稱"
                                aria-label="自訂標籤分類"
                                style={{ '--tw-ring-color': '#000000' }}
                                className="min-w-0 flex-1 p-2 text-xs border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                              />
                              <datalist id="notebook-note-category-suggestions">
                                {noteCategorySuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                              </datalist>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="w-full sm:w-2/3">
                        <label htmlFor="notebook-note-title" className="block text-[11px] font-bold text-slate-600 mb-1 flex flex-wrap justify-between">
                          <span>標題（選填，最多 30 字）</span>
                          <span className="text-[10px] text-slate-400">{noteTitleInputValue.length}/30</span>
                        </label>
                        <input
                          id="notebook-note-title"
                          ref={noteTitleInputRef}
                          type="text"
                          maxLength={30}
                          list="notebook-note-title-suggestions"
                          autoComplete="off"
                          placeholder="留白時會使用筆記內容第一行"
                          value={noteTitleInputValue}
                          onFocus={() => setNoteVoiceTarget('title')}
                          onChange={(e) => {
                            setNoteTitle(e.target.value);
                            setIsNotebookFormDraftDirty(true);
                          }}
                          style={{ '--tw-ring-color': '#000000' }}
                          className="w-full p-2 text-xs border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />
                        <datalist id="notebook-note-title-suggestions">
                          {noteTitleSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                        </datalist>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="notebook-note-content" className="block text-[11px] font-bold text-slate-600 mb-1 flex flex-wrap justify-between">
                        <span>筆記內容 (純文字，最多 {NOTE_CONTENT_MAX_LENGTH} 字)</span>
                        <span className={`text-[10px] ${noteContent.length >= NOTE_CONTENT_MAX_LENGTH ? 'text-red-500 font-bold' : 'text-slate-400'}`}>
                          {noteContent.length}/{NOTE_CONTENT_MAX_LENGTH}
                        </span>
                      </label>
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                        <textarea
                          id="notebook-note-content"
                          ref={noteContentInputRef}
                          rows={5}
                          maxLength={NOTE_CONTENT_MAX_LENGTH}
                          placeholder="在此輸入筆記細節..."
                          value={noteContent}
                          onFocus={() => setNoteVoiceTarget('content')}
                          onChange={(e) => {
                            setNoteContent(e.target.value);
                            setIsNotebookFormDraftDirty(true);
                          }}
                          style={{ '--tw-ring-color': '#000000' }}
                          className="min-w-0 flex-1 p-2 text-xs border rounded-xl bg-white resize-y focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />
                        <div className="flex flex-col gap-2" style={{ width: 'fit-content', minWidth: '110px', marginLeft: 'auto' }}>
                          <div className="space-y-1">
                            <button
                              type="button"
                              aria-expanded={showNotebookTemplates}
                              aria-controls={showNotebookTemplates ? 'notebook-note-template-dialog' : undefined}
                              onClick={() => {
                                setSelectedNotebookTemplateTitle(notebookNoteTemplates[0].title);
                                setShowNotebookTemplates(true);
                              }}
                              style={{ width: '100%' }}
                              className="shrink-0 flex items-center gap-1 px-2 py-2 text-xs font-bold rounded-xl border transition-colors disabled:opacity-50 bg-white border-slate-300 text-slate-900 hover:bg-slate-50"
                            >
                              <Icon name="book" className="w-4 h-4" />
                              快速套用範本
                            </button>
                          </div>
                          {noteVoiceControls}
                        </div>
                      </div>
                      {noteVoiceField !== null ? (
                        <p role="status" aria-live="polite" className="mt-1 text-[10px] font-bold text-red-600">正在聆聽，辨識結果將輸入至{noteVoiceField === 'title' ? '標題' : noteVoiceField === 'category' ? '標籤分類' : noteVoiceField === 'newCategory' ? '新增分類名稱' : noteVoiceField === 'search' ? '搜尋欄' : '筆記內容'}；再次點擊可停止。</p>
                      ) : (
                        <p className="mt-1 text-[10px] text-slate-400">語音辨識需允許麥克風，處理方式依瀏覽器與裝置而異。</p>
                      )}
                      <p className="mt-1 text-[10px] text-slate-400">麥克風測試錄音最長 5 秒，只暫存在此裝置供播放確認，不會上傳。</p>
                      {noteMicTestStatus === 'requesting' && (
                        <p role="status" aria-live="polite" className="mt-1 text-[10px] font-bold text-slate-800">正在等待麥克風權限，請依瀏覽器提示選擇允許。</p>
                      )}
                      {noteMicTestStatus === 'recording' && (
                        <p role="status" aria-live="polite" className="mt-1 text-[10px] font-bold text-red-600">正在錄音，請說幾句話；最長 5 秒，也可以按「停止測試」提早結束。</p>
                      )}
                      {noteMicTestStatus === 'processing' && (
                        <p role="status" aria-live="polite" className="mt-1 text-[10px] font-bold text-slate-800">正在準備播放測試錄音…</p>
                      )}
                      {noteMicTestStatus === 'ready' && noteMicTestAudioUrl && (
                        <div className="mt-1">
                          <p className="mb-1 text-[10px] font-bold text-slate-800">錄音完成，請播放確認是否聽見自己的聲音。</p>
                          <audio
                            controls
                            src={noteMicTestAudioUrl}
                            aria-label="播放麥克風測試錄音"
                            onEnded={() => {
                              clearNoteMicTestAudio();
                              setNoteMicTestStatus('played');
                            }}
                            className="w-full"
                          />
                        </div>
                      )}
                      {noteMicTestStatus === 'played' && (
                        <p role="status" aria-live="polite" className="mt-1 text-[10px] font-bold text-slate-800">播放完成；若沒聽清楚，可再按「測試麥克風」試一次。</p>
                      )}
                      {noteMicTestError && (
                        <p role="alert" className="mt-1 text-[10px] font-bold text-red-600">{noteMicTestError}</p>
                      )}
                    </div>

                    {editingNoteId === null && isNotebookFormDraftDirty && (
                      <p role="status" className="text-[10px] text-slate-400">
                        草稿會自動保存在此瀏覽器；完成新增或清除草稿後移除。
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="submit"
                        className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-xs shadow-sm transition-colors"
                      >
                        {editingNoteId !== null ? '💾 儲存修改' : '➕ 新增筆記'}
                      </button>
                      {editingNoteId !== null && (
                        <button
                          type="button"
                          onClick={handleCancelEditNote}
                          className="px-4 py-2 border border-slate-300 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-100 transition-colors"
                        >
                          取消
                        </button>
                      )}
                      {editingNoteId === null && isNotebookFormDraftDirty && (
                        <button
                          type="button"
                          onClick={handleClearNotebookFormDraft}
                          className="flex-1 py-2 border rounded-xl text-slate-500 font-bold"
                        >
                          清除草稿
                        </button>
                      )}
                    </div>
                  </form>

                  {/* Filter tabs */}
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center gap-2">
                      <input
                        id="notebook-search-input"
                        ref={noteSearchInputRef}
                        type="search"
                        value={noteSearchQuery}
                        onFocus={() => setNoteVoiceTarget('search')}
                        onChange={(e) => setNoteSearchQuery(e.target.value)}
                        placeholder="搜尋筆記標題或內容..."
                        aria-label="搜尋筆記標題或內容"
                        className="min-w-0 flex-1 p-2 text-xs border rounded-xl bg-white focus:outline-none"
                      />
                    </div>
                    <div className="flex gap-1 overflow-x-auto no-scrollbar">
                      {['全部', ...availableNoteCategories].map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setFilterNoteCategory(cat)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                            filterNoteCategory === cat
                              ? 'bg-amber-500 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (showNoteCategoryManager && noteVoiceTargetField === 'newCategory') {
                            stopNoteVoiceInput(true);
                            setNoteVoiceTarget('content');
                          }
                          setShowNoteCategoryManager(!showNoteCategoryManager);
                        }}
                        className="flex-1 px-3 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50"
                      >
                        {showNoteCategoryManager ? '收起分類管理' : '管理分類'}
                      </button>
                      <button
                        type="button"
                        onClick={handleRestoreDefaultNoteCategories}
                        className="flex-1 px-3 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50"
                      >
                        還原預設分類
                      </button>
                    </div>
                    {showNoteCategoryManager && (
                      <div className="p-3 border border-amber-200 rounded-xl bg-amber-50/60 space-y-2">
                        <div className="flex gap-2">
                          <input
                            ref={newNoteCategoryInputRef}
                            type="text"
                            value={newNoteCategory}
                            list="notebook-note-category-management-suggestions"
                            autoComplete="off"
                            onFocus={() => setNoteVoiceTarget('newCategory')}
                            onChange={(e) => setNewNoteCategory(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddNoteCategory();
                              }
                            }}
                            placeholder="輸入新分類名稱"
                            aria-label="新增分類名稱"
                            style={{ '--tw-ring-color': '#000000' }}
                            className="flex-1 min-w-0 p-2 text-xs border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                          />
                          <datalist id="notebook-note-category-management-suggestions">
                            {noteCategorySuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
                          </datalist>
                          <button
                            type="button"
                            onClick={handleAddNoteCategory}
                            className="px-3 py-2 bg-amber-500 text-white rounded-lg text-xs font-bold"
                          >
                            新增
                          </button>
                        </div>
                        <div className="space-y-1.5">
                          {availableNoteCategories.filter(category => category !== '未分類').map(category => (
                            <div key={category} className="flex items-center gap-2 p-2 bg-white rounded-lg border border-amber-100">
                              {editingNoteCategory === category ? (
                                <>
                                  <input
                                    type="text"
                                    value={editedNoteCategory}
                                    onChange={(e) => setEditedNoteCategory(e.target.value)}
                                    aria-label={`編輯${category}分類`}
                                    style={{ '--tw-ring-color': '#000000' }}
                                    className="flex-1 min-w-0 p-1.5 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
                                  />
                                  <button type="button" onClick={() => handleRenameNoteCategory(category)} className="text-amber-700 text-xs font-bold">儲存</button>
                                  <button type="button" onClick={() => { setEditingNoteCategory(null); setEditedNoteCategory(''); }} className="text-slate-500 text-xs">取消</button>
                                </>
                              ) : (
                                <>
                                  <span className="flex-1 min-w-0 truncate text-xs text-slate-700">{category}</span>
                                  <button
                                    type="button"
                                    onClick={() => { setEditingNoteCategory(category); setEditedNoteCategory(category); }}
                                    className="text-amber-700 text-xs font-bold"
                                  >
                                    編輯
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteNoteCategory(category)}
                                    className="text-red-500 text-xs font-bold"
                                  >
                                    刪除
                                  </button>
                                </>
                              )}
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (safeSetStorageItem('sun_baby_note_categories_v1', JSON.stringify(noteCategories))) {
                              showToast('✅ 分類已儲存');
                            }
                          }}
                          className="w-full px-3 py-2 bg-amber-500 text-white rounded-lg text-xs font-bold hover:bg-amber-600"
                        >
                          儲存分類
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Notes list */}
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {filteredNotes.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400 border rounded-xl bg-slate-50">
                        {noteSearchQuery.trim()
                          ? '找不到符合搜尋條件的筆記'
                          : `目前沒有${filterNoteCategory === '全部' ? '' : `【${filterNoteCategory}】`}相關筆記`}
                      </div>
                    ) : (
                      filteredNotes.map((note) => (
                        <div key={note.id} className="p-3 border rounded-xl bg-white shadow-sm space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded font-bold text-[10px]">
                              {note.category || note.tag || '未分類'}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-slate-400">{note.createdAt}</span>
                              <button
                                onClick={() => handleStartEditNote(note)}
                                className="text-amber-600 hover:text-amber-800 font-bold text-xs"
                                title="編輯筆記"
                              >
                                <Icon name="edit" className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteNote(note.id)}
                                className="text-slate-400 hover:text-red-500 text-xs"
                                title="刪除筆記"
                              >
                                <Icon name="trash" className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <h4 className="font-bold text-xs text-slate-800">{getNoteDisplayTitle(note)}</h4>
                          {note.content && (
                            <p className="text-xs text-slate-600 whitespace-pre-wrap leading-relaxed bg-slate-50 p-2 rounded-lg border border-slate-100">
                              {note.content}
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {showNotebookTemplates && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
              <div
                id="notebook-note-template-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="notebook-note-template-title"
                aria-describedby="notebook-note-template-description"
                className="w-full max-w-md p-5 rounded-2xl border shadow-xl bg-white space-y-4 max-h-[calc(100vh-2rem)] overflow-y-auto"
              >
                <div className="flex items-center justify-between pb-3 border-b">
                  <h3 id="notebook-note-template-title" className="font-bold text-base text-amber-800">
                    快速套用範本
                  </h3>
                  <button
                    type="button"
                    aria-label="關閉範本選擇"
                    onClick={() => {
                      setShowNotebookTemplates(false);
                      setSelectedNotebookTemplateTitle(null);
                      noteContentInputRef.current?.focus();
                    }}
                    className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
                  >
                    <Icon name="x" className="w-5 h-5" />
                  </button>
                </div>
                <p id="notebook-note-template-description" className="text-sm text-slate-500">
                  選擇要套用的筆記範本
                </p>
                <div className="flex flex-col gap-2" role="radiogroup" aria-label="快速筆記範本">
                  {notebookNoteTemplates.map(template => (
                    <label
                      key={template.title}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-amber-50/60"
                    >
                      <input
                        type="radio"
                        name="notebook-note-template"
                        value={template.title}
                        autoFocus={template.title === notebookNoteTemplates[0].title}
                        checked={selectedNotebookTemplateTitle === template.title}
                        onChange={() => setSelectedNotebookTemplateTitle(template.title)}
                        className="accent-blue-600"
                      />
                      <span className={`font-bold text-slate-700 ${template.title === '醫師交代與待追蹤事項' ? 'whitespace-nowrap' : ''}`}>{template.title}</span>
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={!selectedNotebookTemplateTitle}
                  onClick={() => {
                    const selectedTemplate = notebookNoteTemplates.find(template => (
                      template.title === selectedNotebookTemplateTitle
                    ));
                    if (selectedTemplate) handleApplyNotebookNoteTemplate(selectedTemplate);
                  }}
                  className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  套用範本
                </button>
              </div>
            </div>
          )}

          {showNoteDiscardDialog && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
              <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="note-discard-title"
                aria-describedby="note-discard-description"
                className="w-full max-w-sm p-5 rounded-2xl border shadow-xl bg-white space-y-3"
              >
                <h3 id="note-discard-title" className="font-bold text-sm text-amber-700">
                  筆記尚未儲存
                </h3>
                <p id="note-discard-description" className="text-xs text-slate-600">
                  放棄後會清除這次尚未儲存的筆記，已儲存的筆記不受影響。要繼續編輯嗎？
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowNoteDiscardDialog(false)}
                    className="flex-1 py-2 text-xs border rounded-xl text-slate-500 font-bold"
                  >
                    繼續編輯
                  </button>
                  <button
                    type="button"
                    onClick={handleDiscardNoteAndClose}
                    className="flex-1 py-2 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md"
                  >
                    放棄並關閉
                  </button>
                </div>
              </div>
            </div>
          )}

          {noteConfirmation && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[70]">
              <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="notebook-confirmation-title"
                aria-describedby="notebook-confirmation-description"
                className="w-full max-w-sm p-5 rounded-2xl border shadow-xl bg-white space-y-3"
              >
                <h3 id="notebook-confirmation-title" className="font-bold text-sm text-amber-700">
                  筆記本
                </h3>
                <p id="notebook-confirmation-description" className="text-xs text-slate-600 whitespace-pre-wrap">
                  {noteConfirmation.message}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setNoteConfirmation(null)}
                    className="flex-1 py-2 text-xs border rounded-xl text-slate-500 font-bold"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmNoteAction}
                    className="flex-1 py-2 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md"
                  >
                    確定
                  </button>
                </div>
              </div>
            </div>
          )}

          {showStorageManagerModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
              <div className="w-full max-w-md p-5 rounded-2xl border shadow-xl bg-white space-y-4 text-xs">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-bold text-sm text-amber-700 flex items-center gap-1.5">
                    <Icon name="hardDrive" className="w-4 h-4" />
                    儲存空間管理
                  </h3>
                  <button onClick={() => setShowStorageManagerModal(false)} className="text-slate-400 hover:text-slate-600">
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>
                <div className={`rounded-xl border p-3 ${storageUsage.percent >= 100 ? 'bg-red-50 border-red-200 text-red-800' : storageUsage.percent >= 80 ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                  <p className="font-bold">本機儲存空間（Local Storage）</p>
                  <p className="text-lg font-black mt-1">{formatStorageUsage(storageUsage.bytes)} / 5 MB（使用率約 {storageUsage.percent}%）</p>
                  <div
                    role="progressbar"
                    aria-label="本機儲存空間使用率"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow={storageUsagePercent}
                    className="w-full h-3 bg-slate-200 rounded-full overflow-hidden mt-2"
                  >
                    <div
                      className="h-full bg-blue-500 rounded-full transition-all duration-500"
                      style={{ width: `${storageUsagePercent}%` }}
                    ></div>
                  </div>
                  <p className="text-[10px] leading-relaxed mt-1">上限為常見估計值，實際限制可能依瀏覽器與瀏覽模式有所不同。</p>
                </div>
                <details className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <summary className="font-bold text-slate-700">各類資料用量</summary>
                  <p data-storage-total-bytes={storageUsage.bytes} className="text-[11px] leading-relaxed mt-2 font-bold">
                    分類合計：{storageUsage.bytes.toLocaleString()} 字元（估算）
                  </p>
                  {storageUsage.categories.map(category => (
                    <div key={category.id} className="flex justify-between gap-3 text-[11px] leading-relaxed">
                      <span>{category.label}</span>
                      <span data-storage-category-bytes={category.bytes}>{category.bytes.toLocaleString()} 字元（估算）</span>
                    </div>
                  ))}
                  <p className="text-[10px] leading-relaxed mt-1 text-slate-500">
                    分類合計與上方用量採相同估算方式；未對應的項目會列入「其他設定與資料」。
                  </p>
                </details>
                {storageUsage.percent >= 80 && (
                  <p className="text-[11px] leading-relaxed text-red-700">
                    {storageUsage.percent >= 100
                      ? '儲存量已達估計上限，請先下載完整備份，再整理不需要保留的本機資料。'
                      : '儲存量已達 80% 警戒值，建議先下載備份並檢查本機資料。'}
                  </p>
                )}
                <p className="text-[10px] leading-relaxed text-slate-500">
                  匯入備份前會自動檢查本機儲存空間；建議定期下載並妥善保存完整備份，以便需要時還原資料。
                </p>
                <div className="grid gap-2">
                  <button
                    onClick={handleRefreshStorageUsage}
                    className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-bold"
                  >
                    重新計算目前使用量
                  </button>
                  <button
                    onClick={() => { setShowStorageManagerModal(false); setShowBackupModal(true); }}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold"
                  >
                    下載完整備份
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Backup Modal */}
          {showBackupModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-start sm:items-center justify-center overflow-y-auto p-4 z-50">
              <div className="w-full max-w-md my-2 sm:my-0 p-5 rounded-2xl border shadow-xl bg-white space-y-4 max-h-[calc(100vh-2rem)] overflow-y-auto text-xs box-border">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-bold text-sm text-amber-700 flex items-center gap-1.5">
                    <Icon name="database" className="w-4 h-4" />
                    備份與還原
                  </h3>
                  <button onClick={() => setShowBackupModal(false)} className="text-slate-400 hover:text-slate-600">
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2 bg-amber-50 p-3 rounded-xl border border-amber-200 text-amber-900">
                    <h4 className="font-bold text-xs">📤 匯出備份</h4>
                    <p className="text-[11px] leading-relaxed">
                      更換裝置或備份資料與設定時使用，可以匯出完整紀錄檔案；未完成的筆記草稿也會一併匯出。
                    </p>
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={handleExportBackupJSON}
                        className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold flex items-center justify-center gap-1 shadow-sm transition-colors"
                      >
                        <Icon name="download" className="w-3.5 h-3.5" />
                        下載備份檔案
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 bg-blue-50 p-3 rounded-xl border border-blue-200 text-blue-900">
                    <h4 className="font-bold text-xs">📥 還原資料</h4>
                    <p className="text-[11px] leading-relaxed">
                      更換裝置或還原資料與設定時使用，可以匯入完整紀錄檔案，並還原其中的未完成筆記草稿。
                    </p>
                    <div className="space-y-2 pt-1">
                      <label className="block w-full py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-bold text-center cursor-pointer shadow-sm transition-colors">
                        <Icon name="upload" className="w-3.5 h-3.5 inline mr-1" />
                        選擇備份檔案
                        <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
                      </label>
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* Data Management Modal */}
          {showDataMgmtModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-start sm:items-center justify-center overflow-y-auto p-4 z-50">
              <div className="w-full max-w-md my-2 sm:my-0 p-5 rounded-2xl border shadow-xl bg-white space-y-4 max-h-[calc(100vh-2rem)] overflow-y-auto text-xs box-border">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-bold text-sm text-amber-700 flex items-center gap-1.5">
                    <Icon name="trash" className="w-4 h-4" />
                    資料管理
                  </h3>
                  <button onClick={() => setShowDataMgmtModal(false)} className="text-slate-400 hover:text-slate-600">
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200 text-slate-700">
                    <p className="font-bold text-xs">🧹 個別清除功能</p>
                    <p className="text-[11px] leading-relaxed">
                      提供各類資料的單獨清除選項。請先確認是否已備份重要資料，再進行清除。
                    </p>
                  </div>

                  <div className="grid gap-2">
                    <p className="font-bold text-xs text-slate-700">資料清除</p>
                    <button
                      onClick={handleClearBabyProfile}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Icon name="trash" className="w-4 h-4" />
                      清除寶寶基本資料
                    </button>
                    <button
                      onClick={handleClearLogs}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Icon name="trash" className="w-4 h-4" />
                      清除照護日誌
                    </button>
                    <button
                      onClick={handleClearInputSuggestions}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Icon name="trash" className="w-4 h-4" />
                      清除所有輸入建議
                    </button>
                    <button
                      onClick={handleClearCareReminders}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Icon name="trash" className="w-4 h-4" />
                      清除照護提醒
                    </button>
                    <button
                      onClick={handleClearCareCalendarEvents}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Icon name="trash" className="w-4 h-4" />
                      清除照護行事曆
                    </button>
                    <button
                      onClick={handleClearDoctorNotes}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Icon name="trash" className="w-4 h-4" />
                      清除看診備忘
                    </button>
                    <button
                      onClick={handleClearNotes}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Icon name="trash" className="w-4 h-4" />
                      清除筆記本
                    </button>
                    <button
                      onClick={handleClearGrowthData}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Icon name="trash" className="w-4 h-4" />
                      清除所有生長測量紀錄
                    </button>
                    <button
                      onClick={handleClearMilestones}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Icon name="trash" className="w-4 h-4" />
                      清除發展里程碑
                    </button>
                    <p className="font-bold text-xs text-slate-700">還原預設設定</p>
                    <button
                      onClick={handleResetMilkSettings}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Icon name="trash" className="w-4 h-4" />
                      重設奶量設定/目標
                    </button>
                    <button
                      onClick={handleResetNightMode}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Icon name="moon" className="w-4 h-4" />
                      重設夜間模式設定
                    </button>
                    <button
                      onClick={handleResetPdfExportSettings}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Icon name="settings" className="w-4 h-4" />
                      重設匯出 PDF 設定
                    </button>
                    <button
                      onClick={handleResetGrowthChartSettings}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Icon name="settings" className="w-4 h-4" />
                      重設生長曲線/月齡模式顯示設定
                    </button>
                    <button
                      onClick={handleResetBlessingCardSettings}
                      className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Icon name="settings" className="w-4 h-4" />
                      還原祝福卡片預設設定
                    </button>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-2.5 text-amber-900">
                    <p className="font-bold text-[11px] mb-1">⚠️ 還原與清除前請注意</p>
                    <p className="text-[10.5px] leading-relaxed">
                      如果要把資料還原到另一台手機或裝置，先做好備份最安心。至於任何清除操作，這些都是不可逆的動作，請務必先確認是否已備份再執行。若清除瀏覽器的網站資料，本機紀錄也會一併刪除；若沒有另存的備份檔案，將無法復原。
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                    <p className="font-bold text-xs text-slate-700">🔑 本機門鎖設定</p>
                    <p className="text-[11px] leading-relaxed text-slate-600">
                      可為此裝置介面設定密碼保護。門鎖設定與復原碼不會納入備份與還原；還原資料後需在該裝置重新設定。
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDataMgmtModal(false);
                        openAppLockSettings();
                      }}
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      開啟本機門鎖設定
                    </button>
                  </div>

                  <div className="pt-2 border-t">
                    <button
                      onClick={handleResetData}
                      className="w-full py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <Icon name="trash" className="w-3.5 h-3.5" />
                      清除所有資料並還原預設設定
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showPdfSettingsModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-start sm:items-center justify-center overflow-y-auto p-4 z-[60]">
              <div className="w-full max-w-md my-2 sm:my-0 p-5 rounded-2xl border shadow-xl bg-white space-y-4 max-h-[calc(100vh-2rem)] overflow-y-auto text-xs">
                <div className="flex items-center justify-between pb-3 border-b">
                  <h3 className="font-bold text-base text-amber-800 flex items-center gap-2">
                    <Icon name="settings" className="w-5 h-5" />
                    匯出 PDF 設定
                  </h3>
                  <button onClick={closePdfSettingsModal} className="p-1.5 rounded-lg hover:bg-slate-100" title="關閉">
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <p className="font-bold text-slate-700">匯出資料</p>
                  {[
                    ['profile', '寶寶基本資料與最新數值'],
                    ['growthRecords', '生長測量紀錄表'],
                    ['growthChart', '矯正月齡生長曲線圖'],
                    ['milestones', '矯正月齡發展里程碑檢核'],
                    ['todayMilkProgress', '今日總奶量進度'],
                    ['careReminders', '照護提醒'],
                    ['careCalendar', '照護行事曆'],
                    ['careLogs', '照護日誌'],
                    ['doctor', '門診提問與看診備忘'],
                    ['notes', '筆記本']
                  ].map(([key, label]) => (
                    <div key={key} className="space-y-1">
                      <div className={key === 'careLogs' && pdfExportDraft.careLogs ? 'flex items-center gap-2' : undefined}>
                        <label
                          className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-amber-50/60"
                          style={key === 'careLogs' && pdfExportDraft.careLogs ? { flex: 1 } : undefined}
                        >
                          <input
                            type="checkbox"
                            checked={pdfExportDraft[key]}
                            onChange={(event) => setPdfExportDraft((current) => ({ ...current, [key]: event.target.checked }))}
                            className="accent-blue-600"
                          />
                          <span className="font-bold text-slate-700">{label}</span>
                          {pdfExportDraft.showEstimatedPageCount && (
                            <span className="shrink-0 text-[10px] text-slate-500" style={{ marginLeft: 'auto' }}>
                              {pdfExportDraft[key]
                                ? pdfPageEstimate.isValidRange
                                  ? `約 ${pdfPageEstimate.pagesBySection[key] || 1} 頁`
                                  : '待設定日期'
                                : '未選取'}
                            </span>
                          )}
                        </label>
                        {key === 'careLogs' && pdfExportDraft.careLogs && (
                          <button
                            type="button"
                            onClick={() => setShowPdfCareLogTypesModal(true)}
                            className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-2 text-[10px] font-bold text-slate-600 hover:bg-slate-50"
                          >
                            選擇類型（{Object.values(pdfExportDraft.careLogTypes).filter(Boolean).length}/{pdfCareLogTypeOptions.length}）
                          </button>
                        )}
                      </div>
                      {key === 'growthChart' && pdfExportDraft.growthChart && (!showPercentiles || !showZeroBaseline) && (
                        <p className="ml-1 rounded-lg bg-amber-50 px-3 py-2 text-amber-800">
                          目前圖表的{!showPercentiles && !showZeroBaseline ? '百分位曲線與基準線' : !showPercentiles ? '百分位曲線' : '基準線'}為隱藏，匯出 PDF 時也不會顯示。
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <p className="font-bold text-slate-700">匯出設定</p>

                <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-amber-50/60">
                  <input
                    type="checkbox"
                    checked={pdfExportDraft.showExportTime}
                    onChange={(event) => setPdfExportDraft((current) => ({ ...current, showExportTime: event.target.checked }))}
                    className="accent-blue-600"
                  />
                  <span className="font-bold text-slate-700">顯示匯出時間</span>
                </label>

                <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-amber-50/60">
                  <input
                    type="checkbox"
                    checked={pdfExportDraft.showPageNumbers}
                    onChange={(event) => setPdfExportDraft((current) => ({ ...current, showPageNumbers: event.target.checked }))}
                    className="accent-blue-600"
                  />
                  <span className="font-bold text-slate-700">顯示頁碼</span>
                </label>

                <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-amber-50/60">
                  <input
                    type="checkbox"
                    checked={pdfExportDraft.showEstimatedPageCount}
                    onChange={(event) => setPdfExportDraft((current) => ({ ...current, showEstimatedPageCount: event.target.checked }))}
                    className="accent-blue-600"
                  />
                  <span className="font-bold text-slate-700">顯示預估頁數</span>
                </label>

                <div className="space-y-1">
                  <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-amber-50/60">
                    <input
                      type="checkbox"
                      checked={pdfExportDraft.encryptPdf}
                      onChange={(event) => setPdfExportDraft((current) => ({ ...current, encryptPdf: event.target.checked }))}
                      className="accent-blue-600"
                    />
                    <span className="font-bold text-slate-700">匯出加密 PDF</span>
                  </label>
                  {pdfExportDraft.encryptPdf && (
                    <p className="ml-1 rounded-lg bg-amber-50 px-3 py-2 text-amber-800">
                      匯出時需設定 4 至 8 個字元的密碼，PDF 採 AES-256 加密。密碼不會儲存；忘記密碼後，巴掌小太陽無法取回。
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="pdf-export-date-range" className="font-bold text-slate-700 block">時間範圍</label>
                  <select
                    id="pdf-export-date-range"
                    value={pdfExportDraft.range}
                    onChange={(event) => setPdfExportDraft((current) => ({ ...current, range: event.target.value }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2.5 bg-white"
                  >
                    <option value="all">全部日期</option>
                    <option value="7">最近 7 天</option>
                    <option value="30">最近 30 天</option>
                    <option value="90">最近 3 個月</option>
                    <option value="custom">自訂日期範圍</option>
                  </select>
                  {pdfExportDraft.range === 'custom' && (
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="font-bold text-slate-600">開始日期</span>
                        <input
                          type="date"
                          value={pdfExportDraft.startDate}
                          onChange={(event) => setPdfExportDraft((current) => ({ ...current, startDate: event.target.value }))}
                          className="w-full border border-slate-300 rounded-xl px-2 py-2"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-bold text-slate-600">結束日期</span>
                        <input
                          type="date"
                          value={pdfExportDraft.endDate}
                          onChange={(event) => setPdfExportDraft((current) => ({ ...current, endDate: event.target.value }))}
                          className="w-full border border-slate-300 rounded-xl px-2 py-2"
                        />
                      </label>
                    </div>
                  )}
                </div>

                {pdfExportDraft.showEstimatedPageCount && (
                  <div role="status" aria-live="polite" className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-amber-900 leading-relaxed">
                    <p className="font-bold">
                      預估總頁數：{pdfPageEstimate.isValidRange
                        ? `約 ${pdfPageEstimate.totalPages} 頁`
                        : '設定有效日期範圍後顯示'}
                    </p>
                    <p className="text-[10px]">
                      依目前勾選項目及資料量估算；區塊可能共用頁面，實際頁數會因文字換行與排版而異。
                    </p>
                  </div>
                )}

                <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-amber-900 leading-relaxed">
                  PDF 可能包含寶寶健康與個人資料；請確認只匯出需要的項目，並妥善保管或刪除不再需要的檔案。
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={closePdfSettingsModal}
                    className="py-2.5 rounded-xl border border-slate-300 text-slate-600 font-bold hover:bg-slate-50"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      try {
                        localStorage.setItem('sun_baby_pdf_export_options_v1', JSON.stringify(pdfExportDraft));
                        setPdfExportOptions({ ...pdfExportDraft });
                        setShowPdfCareLogTypesModal(false);
                        setShowPdfSettingsModal(false);
                        showToast('✅ PDF 匯出設定已儲存');
                      } catch (error) {
                        console.error('Failed to save PDF export settings:', error);
                        showToast('⚠️ 無法儲存 PDF 匯出設定，請稍後再試。');
                      }
                    }}
                    className="py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold"
                  >
                    儲存設定
                  </button>
                </div>
              </div>
            </div>
          )}

          {showPdfCareLogTypesModal && showPdfSettingsModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[70]">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="pdf-care-log-types-title"
                className="w-full max-w-sm p-5 rounded-2xl border shadow-xl bg-white space-y-3"
              >
                <div className="flex items-center justify-between pb-2 border-b">
                  <h3 id="pdf-care-log-types-title" className="font-bold text-base text-amber-800">選擇照護日誌類型</h3>
                  <button
                    type="button"
                    onClick={() => setShowPdfCareLogTypesModal(false)}
                    className="p-1.5 rounded-lg hover:bg-slate-100"
                    title="關閉"
                  >
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-slate-500">選擇要納入 PDF 的照護紀錄</p>
                <div className="grid grid-cols-2 gap-2">
                  {pdfCareLogTypeOptions.map(({ key: typeKey, label: typeLabel }) => (
                    <label key={typeKey} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-amber-50/60">
                      <input
                        type="checkbox"
                        checked={pdfExportDraft.careLogTypes[typeKey]}
                        onChange={(event) => setPdfExportDraft((current) => ({
                          ...current,
                          careLogTypes: {
                            ...current.careLogTypes,
                            [typeKey]: event.target.checked
                          }
                        }))}
                        className="accent-blue-600"
                      />
                      <span className="font-bold text-slate-700">{typeLabel}</span>
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowPdfCareLogTypesModal(false)}
                  className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold"
                >
                  完成
                </button>
              </div>
            </div>
          )}

          {showPdfPasswordModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[70]">
              <form
                autoComplete="off"
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                  handleConfirmPdfPassword();
                }}
                className="w-full max-w-md p-5 rounded-2xl border shadow-xl bg-white space-y-4"
              >
                <div className="flex items-center justify-between pb-3 border-b">
                  <h3 className="font-bold text-base text-amber-800">設定 PDF 開啟密碼</h3>
                  <button type="button" onClick={closePdfPasswordModal} className="p-1.5 rounded-lg hover:bg-slate-100" title="取消">
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3">
                  密碼需為 4 至 8 個字元，開啟 PDF 時會需要此密碼。PDF 採 AES-256 加密，請使用支援此格式的閱讀器。密碼不會儲存；若忘記，巴掌小太陽無法取回。
                </p>
                <div className="space-y-1">
                  <label htmlFor="pdf-export-password" className="block font-bold text-slate-700">密碼</label>
                  <div className="relative">
                    <input
                      id="pdf-export-password"
                      type={showPdfPassword ? 'text' : 'password'}
                      value={pdfPassword}
                      onChange={(event) => {
                        setPdfPassword(event.target.value);
                        setPdfPasswordError('');
                      }}
                      autoComplete="off"
                      autoFocus
                      className="w-full border border-slate-300 rounded-xl px-3 py-2.5 pr-11 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPdfPassword((visible) => !visible)}
                      aria-label={showPdfPassword ? '隱藏密碼' : '顯示密碼'}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                    >
                      <Icon name="eye" className="w-5 h-5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <label htmlFor="pdf-export-password-confirm" className="block font-bold text-slate-700">請再次輸入密碼</label>
                  <div className="relative">
                    <input
                      id="pdf-export-password-confirm"
                      type={showPdfPasswordConfirm ? 'text' : 'password'}
                      value={pdfPasswordConfirm}
                      onChange={(event) => {
                        setPdfPasswordConfirm(event.target.value);
                        setPdfPasswordError('');
                      }}
                      autoComplete="off"
                      className="w-full border border-slate-300 rounded-xl px-3 py-2.5 pr-11 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPdfPasswordConfirm((visible) => !visible)}
                      aria-label={showPdfPasswordConfirm ? '隱藏確認密碼' : '顯示確認密碼'}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                    >
                      <Icon name="eye" className="w-5 h-5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
                {pdfPasswordError && <p className="text-red-600" role="alert">{pdfPasswordError}</p>}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={closePdfPasswordModal}
                    className="py-2.5 rounded-xl border border-slate-300 text-slate-600 font-bold hover:bg-slate-50"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold"
                  >
                    加密並匯出
                  </button>
                </div>
              </form>
            </div>
          )}

          {showMilestoneModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className={`w-full max-w-md p-5 rounded-2xl border shadow-xl ${cardBg}`}>
                <div className="flex justify-between items-center pb-3 border-b mb-4">
                  <h3 className="font-bold text-base text-emerald-800">
                    {editingMilestoneId === null ? '新增發展里程碑' : '編輯發展里程碑'}
                  </h3>
                  <button onClick={() => setShowMilestoneModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                    <Icon name="x" className="w-5 h-5" />
                  </button>
                </div>
                <label className="block text-xs font-bold text-slate-600 mb-1">里程碑內容</label>
                <textarea
                  value={milestoneText}
                  onChange={(event) => setMilestoneText(event.target.value)}
                  rows="4"
                  autoFocus
                  placeholder="例如：能自行翻身（矯正 5-6 個月）"
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm resize-y focus:outline-none focus:ring-2 focus:ring-emerald-300"
                />
                <div className="flex justify-end gap-2 mt-4">
                  <button
                    onClick={() => setShowMilestoneModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSaveMilestone}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold"
                  >
                    儲存
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Restored HTML Card Modal: About & Feature Description */}
          {showHelpModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className={`w-full max-w-xl p-5 rounded-2xl border shadow-xl max-h-[90vh] flex flex-col ${cardBg}`}>
                <div className="flex justify-between items-center pb-3 border-b mb-3">
                  <h3 className="font-bold text-base text-amber-800 flex items-center gap-2">
                    📖 「巴掌小太陽」說明與特色
                  </h3>
                  <button onClick={() => setShowHelpModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                    <Icon name="x" className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-4 pr-1 no-scrollbar text-xs">
                  {/* Grid of 6 Feature Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Card 1 */}
                    <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">
                      <div className="font-bold text-amber-900 text-sm flex items-center gap-1.5">
                        🍼 日常照護與生長紀錄
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        輕鬆記錄每日餵奶量、尿布與洗澡情況及體重，掌握寶寶每一天的微小進步。
                      </p>
                    </div>

                    {/* Card 2 */}
                    <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1">
                      <div className="font-bold text-emerald-900 text-sm flex items-center gap-1.5">
                        🌱 發展里程碑清單
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        精選關鍵成長指標，幫助爸媽安心追蹤寶寶的發展。
                      </p>
                    </div>

                    {/* Card 3 */}
                    <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1">
                      <div className="font-bold text-blue-900 text-sm flex items-center gap-1.5">
                        ⚙️ 彈性雙月齡切換
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        支援對齊【預產期】之矯正月齡（亦稱矯正年齡）與【實際出生日】之實際月齡，並可自由切換生長曲線圖表對照。
                      </p>
                    </div>

                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl space-y-1">
                      <div className="font-bold text-red-700 text-sm flex items-center gap-1.5">
                        🧮 預產期與矯正月齡計算機
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        輸入寶寶出生日期、出生孕週及計算日期，即可推算預產期並查詢矯正月齡與實際月齡。
                      </p>
                    </div>

                    {/* Card 4 */}
                    <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-xl space-y-1">
                      <div className="font-bold text-purple-900 text-sm flex items-center gap-1.5">
                        📝 筆記本
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        使用「快速套用範本」記錄回診問題、醫師交代與日常觀察，草稿會自動暫存並納入備份。也可自由修改分類與筆記內容。
                      </p>
                    </div>

                    {/* Card 5 */}
                    <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-1">
                      <div className="font-bold text-indigo-900 text-sm flex items-center gap-1.5">
                        📄 一鍵匯出 PDF 報表
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        看診或回診時，能直接將記錄匯出成整潔清晰的 PDF，方便與醫療團隊溝通。
                      </p>
                    </div>

                    <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-xl space-y-1">
                      <div className="font-bold text-purple-900 text-sm flex items-center gap-1.5">
                        💉 疫苗接種紀錄
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        記下疫苗名稱、劑次、接種地點與副作用，回診時能快速提供完整資訊。
                      </p>
                    </div>

                    <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1">
                      <div className="font-bold text-emerald-900 text-sm flex items-center gap-1.5">
                        🥣 副食品試吃紀錄
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        參考安全食材清單並記錄份量、過敏等級與反應，安心追蹤每次嘗試。
                      </p>
                    </div>

                    <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">
                      <div className="font-bold text-amber-900 text-sm flex items-center gap-1.5">
                        ☀️ 照護提醒
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        設定照護事項與時間，網頁開啟時會提示；提醒也會納入備份與還原，更換裝置時可先備份再匯入。
                      </p>
                    </div>

                    <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">
                      <div className="font-bold text-amber-900 text-sm flex items-center gap-1.5">
                        🗓️ 照護行事曆
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        整理回診、疫苗與療育安排，已設定的照護提醒也會顯示在行事曆；行事曆安排也會納入備份與還原。
                      </p>
                    </div>

                    <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">
                      <div className="font-bold text-amber-900 text-sm flex items-center gap-1.5">
                        💾 備份與還原
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        可將寶寶基本資料、成長與照護紀錄、筆記及設定匯出為完整備份；更換裝置時可匯入備份還原，未完成的筆記草稿也會一併保存。
                      </p>
                    </div>

                    <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-1">
                      <div className="font-bold text-indigo-900 text-sm flex items-center gap-1.5">
                        🔐 加密 QR Code 跨裝置轉移
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        可用相機掃描或匯入 QR Code 圖片，並輸入轉移碼轉移寶寶基本資料；確認後只更新基本資料，其他紀錄不受影響，資料不會上傳伺服器。
                      </p>
                    </div>

                  </div>

                  <a
                    href="./docs/使用說明.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold flex items-center justify-center gap-1 shadow-sm transition-colors"
                  >
                    📖 查看完整使用說明
                  </a>

                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                      💻 系統資訊
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-slate-600">
                      <p><span className="font-bold">裝置型號：</span>{systemInfo.deviceModel}</p>
                      <p><span className="font-bold">作業系統：</span>{systemInfo.operatingSystem}</p>
                      <p className="sm:col-span-2"><span className="font-bold">瀏覽器：</span>{systemInfo.browser}</p>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      資訊由瀏覽器在本機提供，部分裝置可能無法取得精確型號或版本。只有按下複製時才會寫入剪貼簿，不會上傳。
                    </p>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleCopySystemInfo}
                        className="px-3 py-1 bg-amber-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1 shadow-sm"
                      >
                        複製裝置資訊
                      </button>
                    </div>
                  </div>

                  {/* 🌸 溫馨陪伴理念卡片 */}
                  <div className="p-3.5 bg-pink-50/80 border border-pink-200 rounded-xl space-y-1.5">
                    <div className="font-bold text-pink-900 text-sm flex items-center gap-1.5">
                      🌸 溫馨陪伴理念
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      這款工具不帶任何商業盈利目的或複雜條款，只希望能像它的名字一樣，靜靜地陪伴、溫暖每一個需要的家庭。
                    </p>
                    <p className="text-slate-700 leading-relaxed">
                      如果您身邊有早產兒新手爸媽，歡迎將「巴掌小太陽」分享給他們；如果您正走在這段旅程中，也希望這份小工具能陪伴您。願每一位像小太陽般勇敢的孩子，都能在大家的守護下，平安健康地長大！ ❤️
                    </p>
                  </div>

                  {/* ☀️ 給早產兒爸媽的一封信卡片 */}
                  <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl space-y-2.5 text-amber-950 shadow-sm">
                    <div className="font-bold text-amber-900 text-sm flex items-center gap-1.5 border-b border-amber-200 pb-2">
                      ☀️ 給早產兒爸媽的一封信
                    </div>
                    <p className="leading-relaxed">
                      各位辛苦的爸爸媽媽們好，我是亮愷。
                    </p>
                    <p className="leading-relaxed">
                      我是一名在 30 週、僅 1450 公克時出生的早產兒（也就是大家常說的「巴掌仙子」）。一路走來，我深深明白早產兒家庭在育兒起步時，常要面對許多焦慮、手忙腳亂，以及繁瑣的成長紀錄。
                    </p>
                    <p className="leading-relaxed">
                      因此，我利用空閒時間，運用工程師的背景，從無到有打造了一款完全免費、無商業氣息的網頁工具——「巴掌小太陽」，希望能給予這群辛苦的爸媽們一些最實質的陪伴與幫助。
                    </p>
                    <p className="leading-relaxed font-semibold pt-1 border-t border-amber-200/60 text-amber-900">
                      本應用程式由早產兒亮愷以公益為出發點獨立開發，免費提供給所有早產兒家庭使用。
                    </p>
                  </div>

                  {/* 🔒 隱私權與資料安全保護聲明 */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                    <div className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                      🔒 隱私權與資料安全保護聲明
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      巴掌小太陽重視您與寶寶的隱私。本網頁使用瀏覽器本機儲存（Local Storage），保存您輸入的寶寶姓名、生日、預產期，以及體重、身高、頭圍等日常照護紀錄；本工具不會主動將這些紀錄上傳至伺服器。
                    </p>
                    <p className="text-slate-600 leading-relaxed">
                      語音辨識的處理方式依您使用的瀏覽器與裝置服務而異。
                    </p>
                    <p className="text-slate-600 leading-relaxed">
                      『巴掌小太陽』純粹為公益與照護輔助而生，沒有會員登入或廣告追蹤。請妥善保管您的裝置，並定期備份重要紀錄。希望這份小工具能成為您與寶寶安心育兒路上的陪伴。尊重隱私，也請安心使用。
                    </p>
                  </div>

                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                    <div className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                      © 著作權聲明
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      「巴掌小太陽」由蘇亮愷開發。本人原創之程式碼、介面設計及文字內容，其著作權依法受保護；第三方元件與素材則依各自授權使用。免費提供不代表放棄著作權。
                    </p>
                  </div>

                  <section className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2">
                    <h4 className="font-bold text-blue-900 text-sm">聯絡方式</h4>
                    <p className="text-slate-600 leading-relaxed">
                      使用巴掌小太陽應用程式時若有任何問題，歡迎透過 LINE 與我聯絡。
                    </p>
                    <img
                      src="./images/line-contact-qr.jpg"
                      alt="LINE 聯絡 QR Code"
                      className="mx-auto mt-2 rounded-xl border bg-white p-2"
                      style={{ width: '10rem', height: '10rem' }}
                    />
                  </section>

                  {/* 開發日期 */}
                </div>

                <div className="pt-3 border-t mt-3 flex justify-end">
                  <button
                    onClick={() => setShowHelpModal(false)}
                    className="w-full sm:w-auto px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-md transition-colors"
                  >
                    了解，開始使用！
                  </button>
                </div>
              </div>
            </div>
          )}

          {showWelcomeModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[70]">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="welcome-modal-title"
                aria-describedby="welcome-modal-description"
                className="w-full max-w-sm p-5 rounded-2xl border shadow-xl bg-white space-y-3"
              >
                <h3 id="welcome-modal-title" className="font-bold text-sm text-amber-700">
                  歡迎使用巴掌小太陽
                </h3>
                <div id="welcome-modal-description" className="space-y-2 text-xs text-slate-600 leading-relaxed">
                  <p>紀錄只儲存在目前裝置的瀏覽器，不會上傳至伺服器或自動同步。</p>
                  <p>建議定期使用本網頁的「備份與還原」功能匯出備份，並另存於安全的位置。若清除瀏覽器網站資料，本機紀錄會一併刪除；沒有另存備份時，將無法復原。</p>
                  <p>重要提醒：本工具僅供紀錄與整理參考，不提供診斷或醫療建議，也不能取代醫療專業評估。若對生長曲線、發展里程碑或其他參考資訊有疑問，或擔心寶寶的健康與發展，請與寶寶的醫療團隊討論。</p>
                  <p>您可以現在建立寶寶基本資料，也可以稍後再建立。</p>
                </div>
                <div className="flex flex-col gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleCompleteWelcome();
                      handleOpenEditModal();
                    }}
                    className="w-full py-2 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md"
                  >
                    建立寶寶基本資料
                  </button>
                  <button
                    type="button"
                    onClick={handleCompleteWelcome}
                    className="w-full py-2 text-xs border rounded-xl text-slate-500 font-bold"
                  >
                    稍後建立
                  </button>
                </div>
              </div>
            </div>
          )}

          {showBlessingCardModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[70]">
              <div
                role="dialog"
                aria-modal="true"
                aria-label="祝福卡片製作"
                className="w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 rounded-2xl border shadow-xl bg-white space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-bold text-lg">💌 祝福卡片製作</h2>
                  <button
                    type="button"
                    aria-label="關閉祝福卡片製作"
                    onClick={handleRequestCloseBlessingCardModal}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
                  >
                    關閉
                  </button>
                </div>
                <label className="block text-xs font-semibold text-slate-600">
                  卡片樣式
                  <select
                    aria-label="卡片樣式"
                    value={blessingCardTheme}
                    onChange={event => setBlessingCardTheme(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-normal text-slate-800"
                  >
                    <option value="sunshine">暖陽</option>
                    <option value="blossom">花語</option>
                    <option value="sky">晴空</option>
                  </select>
                </label>
                <label className="block text-xs font-semibold text-slate-600">
                  寶寶暱稱（選填）
                  <input
                    type="text"
                    aria-label="寶寶暱稱（選填）"
                    maxLength={20}
                    value={blessingCardBabyName}
                    onChange={event => setBlessingCardBabyName(event.target.value)}
                    placeholder="例如：小太陽"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-normal text-slate-800"
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-600">
                  想對寶寶說的話
                  <textarea
                    aria-label="想對寶寶說的話"
                    maxLength={120}
                    rows={3}
                    value={blessingCardMessage}
                    onChange={event => setBlessingCardMessage(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-normal text-slate-800 resize-y"
                  />
                </label>
                <div>
                  <p className="mb-1 text-xs font-semibold text-slate-600">卡片預覽</p>
                  <canvas
                    ref={blessingCardCanvasRef}
                    width={1080}
                    height={1350}
                    aria-label="祝福卡片預覽"
                    className="w-full rounded-xl border border-slate-200"
                  />
                </div>
                <p className="text-xs text-slate-500">內容只儲存在本機、不會上傳；儲存的祝福卡片設定也會納入備份與還原。</p>
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleSaveBlessingCardDraft}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50"
                  >
                    儲存並關閉
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadBlessingCard}
                    className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-white hover:bg-amber-600"
                  >
                    下載 JPG
                  </button>
                </div>
              </div>
            </div>
          )}

          {pendingUnsavedChange && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[70]">
              <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="unsaved-change-title"
                aria-describedby="unsaved-change-description"
                className="w-full max-w-sm p-5 rounded-2xl border shadow-xl bg-white space-y-3"
              >
                <h3 id="unsaved-change-title" className="font-bold text-sm text-amber-700">
                  {pendingUnsavedChange.title || '備份與還原'}
                </h3>
                <p
                  id="unsaved-change-description"
                  className={`text-xs text-slate-600 ${pendingUnsavedChange.preserveLineBreaks ? 'whitespace-pre-wrap' : ''}`}
                >
                  {pendingUnsavedChange.message}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleCancelUnsavedChange}
                    className="flex-1 py-2 text-xs border rounded-xl text-slate-500 font-bold"
                  >
                    {pendingUnsavedChange.cancelLabel || '繼續編輯'}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDiscardUnsavedChange}
                    className="flex-1 py-2 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md"
                  >
                    {pendingUnsavedChange.confirmLabel || '放棄並清除'}
                  </button>
                </div>
              </div>
            </div>
          )}
          {pendingCareDeleteConfirmation && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[70]">
              <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="care-delete-confirmation-title"
                aria-describedby="care-delete-confirmation-description"
                className="w-full max-w-sm p-5 rounded-2xl border shadow-xl bg-white space-y-3"
              >
                <h3 id="care-delete-confirmation-title" className="font-bold text-sm text-amber-700">
                  {pendingCareDeleteConfirmation.title}
                </h3>
                <p id="care-delete-confirmation-description" className="text-xs text-slate-600">
                  {pendingCareDeleteConfirmation.message}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPendingCareDeleteConfirmation(null)}
                    className="flex-1 py-2 text-xs border rounded-xl text-slate-500 font-bold"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmCareDelete}
                    className="flex-1 py-2 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md"
                  >
                    確定
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    ReactDOM.createRoot(document.getElementById('root')).render(<App />);
    })();
  