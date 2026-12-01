import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  FileSearch,
  ImagePlus,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  GRIEVANCE_CATEGORIES,
  GrievanceRecord,
  INITIAL_GRIEVANCES,
  Language,
  PORTAL_COPY,
  WARDS_LIST,
} from '@/src/data/constituencyData';

const STORAGE_KEY = 'goghat_mla_grievances_v2';

const STATUS_ORDER: GrievanceRecord['status'][] = [
  'Submitted',
  'Assigned',
  'Inspection',
  'Resolved',
];

function generateComplaintId(): string {
  const num = Math.floor(2000 + Math.random() * 7900);
  return `GOG-2026-${num}`;
}

export const GrievancePortal: React.FC = () => {
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<'submit' | 'track'>('submit');

  // Persisted records (pre-seeded with verified samples + user submissions)
  const [records, setRecords] = useState<GrievanceRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as GrievanceRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_GRIEVANCES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // ignore quota errors
    }
  }, [records]);

  // Submission Form State
  const [citizenName, setCitizenName] = useState('');
  const [phone, setPhone] = useState('');
  const [ward, setWard] = useState(WARDS_LIST[0].en);
  const [category, setCategory] = useState(GRIEVANCE_CATEGORIES[0].id);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<GrievanceRecord | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tracking State
  const [trackQuery, setTrackQuery] = useState('GOG-2026-1042');
  const [trackedRecord, setTrackedRecord] = useState<GrievanceRecord | null>(
    INITIAL_GRIEVANCES[0]
  );
  const [trackNotFound, setTrackNotFound] = useState(false);

  const t = PORTAL_COPY[lang];

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError(
        lang === 'en'
          ? 'Please select a valid JPG or PNG image file.'
          : 'অনুগ্রহ করে একটি বৈধ JPG বা PNG ছবি নির্বাচন করুন।'
      );
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setUploadError(
        lang === 'en'
          ? 'Image must be smaller than 4 MB.'
          : 'ছবির আকার ৪ এমবি-র কম হতে হবে।'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!citizenName.trim() || !phone.trim() || !subject.trim() || !description.trim()) {
      setFormError(
        lang === 'en'
          ? 'Please complete all required fields before submitting.'
          : 'অনুগ্রহ করে জমা দেওয়ার আগে সমস্ত প্রয়োজনীয় তথ্য পূরণ করুন।'
      );
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const targetDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const newId = generateComplaintId();

    const newRecord: GrievanceRecord = {
      id: newId,
      citizenName: citizenName.trim(),
      phone: phone.trim(),
      ward,
      category,
      subject: subject.trim(),
      description: description.trim(),
      createdAt: today,
      status: 'Submitted',
      assignedOfficer: 'Goghat MLA Grievance Cell · Desk 01',
      expectedResolution: targetDate,
      imagePreview,
      updates: [
        {
          date: today,
          noteEn: 'Grievance registered online and queued for ward officer assignment.',
          noteBn: 'অনলাইনে অভিযোগ নথিভুক্ত হয়েছে এবং ওয়ার্ড আধিকারিক নিয়োগের জন্য প্রেরিত হয়েছে।',
        },
      ],
    };

    setRecords((prev) => [newRecord, ...prev]);
    setSubmittedRecord(newRecord);
    setTrackQuery(newId);
    setTrackedRecord(newRecord);
    setTrackNotFound(false);

    // Clear inputs
    setCitizenName('');
    setPhone('');
    setSubject('');
    setDescription('');
    setImagePreview(undefined);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleTrackSearch = (queryOverride?: string) => {
    const q = (queryOverride ?? trackQuery).trim().toUpperCase();
    if (!q) return;
    const match = records.find((r) => r.id.toUpperCase() === q);
    if (match) {
      setTrackedRecord(match);
      setTrackNotFound(false);
    } else {
      setTrackedRecord(null);
      setTrackNotFound(true);
    }
  };

  const handleCopyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback ignore
    }
  };

  const getStepIcon = (step: GrievanceRecord['status']) => {
    switch (step) {
      case 'Submitted':
        return ClipboardCheck;
      case 'Assigned':
        return UserCheck;
      case 'Inspection':
        return FileSearch;
      case 'Resolved':
        return ShieldCheck;
    }
  };

  return (
    <section
      id="grievance"
      className="relative py-24 sm:py-32 px-5 sm:px-8"
      lang={lang}
    >
      <div className="max-w-[1160px] mx-auto">
        {/* Header & Bilingual English / Bengali Switch */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs sm:text-sm text-[#D4A853] tracking-wide mb-3">
              {t.eyebrow}
            </p>
            <h2
              className="font-display font-medium text-[#F5F3EE] leading-[1.05] tracking-tight"
              style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.5rem)' }}
            >
              {t.title}
            </h2>
            <p className="text-sm sm:text-base text-[#B8B4AC] mt-3 max-w-2xl leading-relaxed">
              {t.subtitle}
            </p>
          </div>

          {/* Language Toggle Control (English / বাংলা) */}
          <div className="inline-flex items-center p-1 bg-[#101015] border border-white/10 rounded-sm self-start md:self-end shrink-0">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap min-h-[38px] ${
                lang === 'en'
                  ? 'bg-[#D4A853] text-[#070709]'
                  : 'text-[#9A9891] hover:text-[#F5F3EE]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('bn')}
              className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap min-h-[38px] ${
                lang === 'bn'
                  ? 'bg-[#D4A853] text-[#070709]'
                  : 'text-[#9A9891] hover:text-[#F5F3EE]'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>

        {/* Main Accessible Civic Service Desk Card */}
        <div className="surface-panel-strong rounded-sm overflow-hidden">
          {/* Action Tabs */}
          <div
            role="tablist"
            aria-label="Citizen Portal Mode"
            className="grid grid-cols-2 border-b border-white/10 bg-[#0B0B0F]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'submit'}
              onClick={() => setActiveTab('submit')}
              className={`py-4 px-5 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
                activeTab === 'submit'
                  ? 'border-[#D4A853] text-[#F5F3EE] bg-[#141311]'
                  : 'border-transparent text-[#9A9891] hover:text-[#F5F3EE]'
              }`}
            >
              {t.tabSubmit}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'track'}
              onClick={() => setActiveTab('track')}
              className={`py-4 px-5 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
                activeTab === 'track'
                  ? 'border-[#D4A853] text-[#F5F3EE] bg-[#141311]'
                  : 'border-transparent text-[#9A9891] hover:text-[#F5F3EE]'
              }`}
            >
              {t.tabTrack}
            </button>
          </div>

          <div className="p-6 sm:p-10">
            {activeTab === 'submit' ? (
              submittedRecord ? (
                /* Instant Receipt & Unique Complaint ID View */
                <div className="max-w-xl mx-auto py-4 text-center space-y-6">
                  <div className="w-12 h-12 rounded-full bg-[#D4A853]/15 border border-[#D4A853]/50 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6 text-[#E8C57B]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-3xl text-[#F5F3EE]">
                      {t.successTitle}
                    </h3>
                    <p className="text-sm text-[#B8B4AC] mt-2">
                      {t.successSubtitle}
                    </p>
                  </div>

                  <div className="p-5 bg-[#0A0A0E] border border-[#D4A853]/45 rounded-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-left">
                      <div className="text-xs text-[#9A9891]">Unique Complaint ID</div>
                      <div className="font-mono tabular-nums text-2xl text-[#E8C57B] font-medium mt-0.5">
                        {submittedRecord.id}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyId(submittedRecord.id)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#F5F3EE] border border-white/15 hover:border-[#D4A853] rounded-sm transition-colors min-h-[40px]"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#E8C57B]" />
                          <span>{t.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{t.copyId}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('track');
                        handleTrackSearch(submittedRecord.id);
                      }}
                      className="px-6 py-3 text-sm font-medium text-[#070709] bg-[#D4A853] hover:bg-[#E8C57B] rounded-sm transition-colors min-h-[44px]"
                    >
                      {t.trackNow}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmittedRecord(null)}
                      className="px-6 py-3 text-sm font-medium text-[#F5F3EE] border border-white/15 hover:border-[#D4A853]/60 rounded-sm transition-colors min-h-[44px]"
                    >
                      {t.submitAnother}
                    </button>
                  </div>
                </div>
              ) : (
                /* Clean Accessible Submission Form */
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  {formError && (
                    <div
                      role="alert"
                      className="p-3.5 bg-[#2A1414] border border-[#E05A47]/50 text-[#F5C2B8] text-sm rounded-sm"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="citizen-name"
                        className="block text-xs font-medium text-[#D8D5CD] mb-2"
                      >
                        {t.fullName} *
                      </label>
                      <input
                        id="citizen-name"
                        type="text"
                        required
                        value={citizenName}
                        onChange={(e) => setCitizenName(e.target.value)}
                        placeholder={t.fullNamePlaceholder}
                        className="w-full px-4 py-3 text-sm bg-[#09090D] border border-white/15 focus:border-[#D4A853] text-[#F5F3EE] placeholder:text-[#6E6C66] rounded-sm outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="citizen-phone"
                        className="block text-xs font-medium text-[#D8D5CD] mb-2"
                      >
                        {t.phone} *
                      </label>
                      <input
                        id="citizen-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t.phonePlaceholder}
                        className="w-full px-4 py-3 text-sm bg-[#09090D] border border-white/15 focus:border-[#D4A853] text-[#F5F3EE] placeholder:text-[#6E6C66] rounded-sm outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="citizen-ward"
                        className="block text-xs font-medium text-[#D8D5CD] mb-2"
                      >
                        {t.ward} *
                      </label>
                      <select
                        id="citizen-ward"
                        value={ward}
                        onChange={(e) => setWard(e.target.value)}
                        className="w-full px-4 py-3 text-sm bg-[#09090D] border border-white/15 focus:border-[#D4A853] text-[#F5F3EE] rounded-sm outline-none transition-colors"
                      >
                        {WARDS_LIST.map((w) => (
                          <option key={w.en} value={w.en}>
                            {lang === 'en' ? w.en : w.bn}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="citizen-category"
                        className="block text-xs font-medium text-[#D8D5CD] mb-2"
                      >
                        {t.category} *
                      </label>
                      <select
                        id="citizen-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-4 py-3 text-sm bg-[#09090D] border border-white/15 focus:border-[#D4A853] text-[#F5F3EE] rounded-sm outline-none transition-colors"
                      >
                        {GRIEVANCE_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {lang === 'en' ? c.en : c.bn}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="citizen-subject"
                      className="block text-xs font-medium text-[#D8D5CD] mb-2"
                    >
                      {t.subject} *
                    </label>
                    <input
                      id="citizen-subject"
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={t.subjectPlaceholder}
                      className="w-full px-4 py-3 text-sm bg-[#09090D] border border-white/15 focus:border-[#D4A853] text-[#F5F3EE] placeholder:text-[#6E6C66] rounded-sm outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="citizen-description"
                      className="block text-xs font-medium text-[#D8D5CD] mb-2"
                    >
                      {t.description} *
                    </label>
                    <textarea
                      id="citizen-description"
                      rows={4}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={t.descriptionPlaceholder}
                      className="w-full px-4 py-3 text-sm bg-[#09090D] border border-white/15 focus:border-[#D4A853] text-[#F5F3EE] placeholder:text-[#6E6C66] rounded-sm outline-none transition-colors resize-y"
                    />
                  </div>

                  {/* Supporting Site Image Upload */}
                  <div className="p-4 bg-[#09090D] border border-dashed border-white/20 rounded-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-medium text-[#F5F3EE]">
                          {t.uploadLabel}
                        </div>
                        <div className="text-xs text-[#9A9891] mt-0.5">
                          {t.uploadHint}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handlePhotoChange}
                          className="sr-only"
                          id="grievance-photo-upload"
                        />
                        <label
                          htmlFor="grievance-photo-upload"
                          className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#F5F3EE] border border-white/15 hover:border-[#D4A853] rounded-sm transition-colors min-h-[40px]"
                        >
                          <ImagePlus className="w-4 h-4 text-[#D4A853]" aria-hidden="true" />
                          <span>{t.uploadCta}</span>
                        </label>
                      </div>
                    </div>

                    {uploadError && (
                      <p className="text-xs text-[#F5A89C] mt-2">{uploadError}</p>
                    )}

                    {imagePreview && (
                      <div className="mt-4 flex items-center gap-4 pt-3 border-t border-white/10">
                        <img
                          src={imagePreview}
                          alt="Uploaded grievance site preview"
                          className="w-24 h-16 object-cover rounded-sm border border-[#D4A853]/40"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setImagePreview(undefined);
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          className="inline-flex items-center gap-1.5 text-xs text-[#F5A89C] hover:text-white transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.removePhoto}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    <span className="text-xs text-[#9A9891]">{t.officeHours}</span>
                    <button
                      type="submit"
                      className="px-7 py-3.5 text-sm font-medium text-[#070709] bg-[#D4A853] hover:bg-[#E8C57B] rounded-sm transition-colors whitespace-nowrap min-h-[44px]"
                    >
                      {t.submitBtn}
                    </button>
                  </div>
                </form>
              )
            ) : (
              /* Complaint Tracking Interface */
              <div className="space-y-8">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleTrackSearch();
                  }}
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <label htmlFor="track-complaint-id" className="sr-only">
                    {t.trackTitle}
                  </label>
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 text-[#9A9891] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="track-complaint-id"
                      type="text"
                      value={trackQuery}
                      onChange={(e) => setTrackQuery(e.target.value)}
                      placeholder={t.trackPlaceholder}
                      className="w-full pl-11 pr-4 py-3 text-sm font-mono bg-[#09090D] border border-white/15 focus:border-[#D4A853] text-[#F5F3EE] placeholder:text-[#6E6C66] rounded-sm outline-none transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3 text-sm font-medium text-[#070709] bg-[#D4A853] hover:bg-[#E8C57B] rounded-sm transition-colors whitespace-nowrap min-h-[44px]"
                  >
                    {t.trackBtn}
                  </button>
                </form>

                {/* Sample Verified Complaint IDs */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#9A9891]">
                  <span>{t.sampleIdsLabel}</span>
                  {records.slice(0, 3).map((rec) => (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => {
                        setTrackQuery(rec.id);
                        handleTrackSearch(rec.id);
                      }}
                      className="font-mono tabular-nums text-[#E8C57B] hover:underline"
                    >
                      {rec.id}
                    </button>
                  ))}
                </div>

                {trackNotFound && (
                  <div
                    role="status"
                    className="p-4 bg-[#191512] border border-[#D4A853]/35 text-sm text-[#D8D5CD] rounded-sm"
                  >
                    {t.notFound}
                  </div>
                )}

                {trackedRecord && (
                  <div className="border border-white/10 bg-[#0A0A0E] rounded-sm p-6 sm:p-7 space-y-7">
                    {/* Record Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-white/10 pb-5">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9A9891]">
                          <span className="font-mono tabular-nums text-[#E8C57B] font-medium">
                            {trackedRecord.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{trackedRecord.ward}</span>
                          <span aria-hidden="true">·</span>
                          <span>{trackedRecord.category}</span>
                        </div>
                        <h3 className="font-display text-2xl sm:text-3xl text-[#F5F3EE] mt-2">
                          {trackedRecord.subject}
                        </h3>
                        <p className="text-sm text-[#B8B4AC] mt-2 leading-relaxed">
                          {trackedRecord.description}
                        </p>
                      </div>

                      <div className="shrink-0 text-left sm:text-right text-xs space-y-1">
                        <div className="text-[#9A9891]">{t.registeredOn}</div>
                        <div className="font-mono tabular-nums text-[#F5F3EE]">
                          {trackedRecord.createdAt}
                        </div>
                      </div>
                    </div>

                    {/* 4-Stage Visual Progress Timeline (Icons + Text, Never Color-Only) */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {STATUS_ORDER.map((step, idx) => {
                        const currentIdx = STATUS_ORDER.indexOf(trackedRecord.status);
                        const completed = idx <= currentIdx;
                        const Icon = getStepIcon(step);
                        return (
                          <div
                            key={step}
                            className={`p-3.5 rounded-sm border ${
                              completed
                                ? 'bg-[#171510] border-[#D4A853]/60 text-[#F5F3EE]'
                                : 'bg-[#0F0F14] border-white/[0.07] text-[#6E6C66]'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Icon
                                className={`w-4 h-4 shrink-0 ${
                                  completed ? 'text-[#E8C57B]' : 'text-[#6E6C66]'
                                }`}
                                aria-hidden="true"
                              />
                              <span className="text-xs font-medium">
                                {t.steps[step]}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Officer Assignment & Update Log */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
                      <div className="md:col-span-5 space-y-4 text-xs">
                        <div>
                          <div className="text-[#9A9891]">{t.assignedTo}</div>
                          <div className="text-sm text-[#F5F3EE] mt-1 font-medium">
                            {trackedRecord.assignedOfficer}
                          </div>
                        </div>
                        <div>
                          <div className="text-[#9A9891]">{t.expectedBy}</div>
                          <div className="font-mono tabular-nums text-sm text-[#E8C57B] mt-1 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{trackedRecord.expectedResolution}</span>
                          </div>
                        </div>
                        {trackedRecord.imagePreview && (
                          <div className="pt-2">
                            <div className="text-[#9A9891] mb-2">{t.attachedPhoto}</div>
                            <img
                              src={trackedRecord.imagePreview}
                              alt="Citizen uploaded site evidence"
                              className="w-40 h-28 object-cover rounded-sm border border-white/15"
                            />
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-7 space-y-3 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6">
                        {trackedRecord.updates.map((upd, i) => (
                          <div key={i} className="text-sm">
                            <div className="font-mono tabular-nums text-xs text-[#D4A853]">
                              {upd.date}
                            </div>
                            <p className="text-[#D8D5CD] mt-0.5 leading-relaxed">
                              {lang === 'en' ? upd.noteEn : upd.noteBn}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
