import { useState, useRef, useEffect, useMemo } from "react"

// --- Types ----------------------------------------------------------------

export type Country = {
    name: string
    code: string
    dial: string
    flag: string
    /** Formatting mask: "#" = digit placeholder, everything else is literal. */
    format: string
}

export type PhoneChangePayload = {
    country: Country
    /** Formatted national number */
    phone: string
    /** Raw digits only */
    digits: string
    /** Dial code + digits, e.g. "+380671234567" */
    fullNumber: string
    /** Whether all digits are filled per the country mask */
    isComplete: boolean
    /** Validation state (respects `required` and `requireComplete`) */
    isValid: boolean
}

export interface PhoneInputProps {
    /** Form field name attribute */
    name?: string
    /** ISO 3166-1 alpha-2 country code for the default selection */
    defaultCountryCode?: string
    placeholder?: string
    searchPlaceholder?: string
    /** Called on every value or country change */
    onChange?: (payload: PhoneChangePayload) => void
    /** Make the field mandatory */
    required?: boolean
    /** Also require the number to match the full length for the selected country */
    requireComplete?: boolean
    /** Error shown when field is empty */
    errorMessage?: string
    /** Error shown when number is incomplete */
    incompleteMessage?: string

    // --- Styling ---
    errorColor?: string
    borderColor?: string
    focusBorderColor?: string
    backgroundColor?: string
    textColor?: string
    placeholderColor?: string
    dropdownBackgroundColor?: string
    dropdownHoverColor?: string
    borderRadius?: number
    fontSize?: number
    fontFamily?: string
    dropdownMaxHeight?: number
}

// --- Country data ---------------------------------------------------------

export const COUNTRIES: Country[] = [
    { name: "Afghanistan", code: "AF", dial: "+93", flag: "🇦🇫", format: "## ### ####" },
    { name: "Albania", code: "AL", dial: "+355", flag: "🇦🇱", format: "### ### ###" },
    { name: "Algeria", code: "DZ", dial: "+213", flag: "🇩🇿", format: "### ## ## ##" },
    { name: "Argentina", code: "AR", dial: "+54", flag: "🇦🇷", format: "## ####-####" },
    { name: "Armenia", code: "AM", dial: "+374", flag: "🇦🇲", format: "## ### ###" },
    { name: "Australia", code: "AU", dial: "+61", flag: "🇦🇺", format: "### ### ###" },
    { name: "Austria", code: "AT", dial: "+43", flag: "🇦🇹", format: "### #######" },
    { name: "Azerbaijan", code: "AZ", dial: "+994", flag: "🇦🇿", format: "## ### ## ##" },
    { name: "Bahrain", code: "BH", dial: "+973", flag: "🇧🇭", format: "#### ####" },
    { name: "Bangladesh", code: "BD", dial: "+880", flag: "🇧🇩", format: "#### ######" },
    { name: "Belarus", code: "BY", dial: "+375", flag: "🇧🇾", format: "## ###-##-##" },
    { name: "Belgium", code: "BE", dial: "+32", flag: "🇧🇪", format: "### ## ## ##" },
    { name: "Bolivia", code: "BO", dial: "+591", flag: "🇧🇴", format: "#### ####" },
    { name: "Bosnia and Herzegovina", code: "BA", dial: "+387", flag: "🇧🇦", format: "## ### ###" },
    { name: "Brazil", code: "BR", dial: "+55", flag: "🇧🇷", format: "## #####-####" },
    { name: "Bulgaria", code: "BG", dial: "+359", flag: "🇧🇬", format: "### ### ###" },
    { name: "Cambodia", code: "KH", dial: "+855", flag: "🇰🇭", format: "### ### ###" },
    { name: "Canada", code: "CA", dial: "+1", flag: "🇨🇦", format: "(###) ###-####" },
    { name: "Chile", code: "CL", dial: "+56", flag: "🇨🇱", format: "# #### ####" },
    { name: "China", code: "CN", dial: "+86", flag: "🇨🇳", format: "### #### ####" },
    { name: "Colombia", code: "CO", dial: "+57", flag: "🇨🇴", format: "### ### ####" },
    { name: "Costa Rica", code: "CR", dial: "+506", flag: "🇨🇷", format: "#### ####" },
    { name: "Croatia", code: "HR", dial: "+385", flag: "🇭🇷", format: "## ### ####" },
    { name: "Cyprus", code: "CY", dial: "+357", flag: "🇨🇾", format: "## ######" },
    { name: "Czech Republic", code: "CZ", dial: "+420", flag: "🇨🇿", format: "### ### ###" },
    { name: "Denmark", code: "DK", dial: "+45", flag: "🇩🇰", format: "## ## ## ##" },
    { name: "Dominican Republic", code: "DO", dial: "+1", flag: "🇩🇴", format: "(###) ###-####" },
    { name: "Ecuador", code: "EC", dial: "+593", flag: "🇪🇨", format: "## ### ####" },
    { name: "Egypt", code: "EG", dial: "+20", flag: "🇪🇬", format: "### ### ####" },
    { name: "Estonia", code: "EE", dial: "+372", flag: "🇪🇪", format: "#### ####" },
    { name: "Ethiopia", code: "ET", dial: "+251", flag: "🇪🇹", format: "## ### ####" },
    { name: "Finland", code: "FI", dial: "+358", flag: "🇫🇮", format: "## ### ## ##" },
    { name: "France", code: "FR", dial: "+33", flag: "🇫🇷", format: "# ## ## ## ##" },
    { name: "Georgia", code: "GE", dial: "+995", flag: "🇬🇪", format: "### ### ###" },
    { name: "Germany", code: "DE", dial: "+49", flag: "🇩🇪", format: "### ########" },
    { name: "Ghana", code: "GH", dial: "+233", flag: "🇬🇭", format: "## ### ####" },
    { name: "Greece", code: "GR", dial: "+30", flag: "🇬🇷", format: "### ### ####" },
    { name: "Guatemala", code: "GT", dial: "+502", flag: "🇬🇹", format: "#### ####" },
    { name: "Hong Kong", code: "HK", dial: "+852", flag: "🇭🇰", format: "#### ####" },
    { name: "Hungary", code: "HU", dial: "+36", flag: "🇭🇺", format: "## ### ####" },
    { name: "Iceland", code: "IS", dial: "+354", flag: "🇮🇸", format: "### ####" },
    { name: "India", code: "IN", dial: "+91", flag: "🇮🇳", format: "##### #####" },
    { name: "Indonesia", code: "ID", dial: "+62", flag: "🇮🇩", format: "### ### #####" },
    { name: "Iran", code: "IR", dial: "+98", flag: "🇮🇷", format: "### ### ####" },
    { name: "Iraq", code: "IQ", dial: "+964", flag: "🇮🇶", format: "### ### ####" },
    { name: "Ireland", code: "IE", dial: "+353", flag: "🇮🇪", format: "## ### ####" },
    { name: "Israel", code: "IL", dial: "+972", flag: "🇮🇱", format: "## ### ####" },
    { name: "Italy", code: "IT", dial: "+39", flag: "🇮🇹", format: "### ### ####" },
    { name: "Japan", code: "JP", dial: "+81", flag: "🇯🇵", format: "## #### ####" },
    { name: "Jordan", code: "JO", dial: "+962", flag: "🇯🇴", format: "# #### ####" },
    { name: "Kazakhstan", code: "KZ", dial: "+7", flag: "🇰🇿", format: "### ###-##-##" },
    { name: "Kenya", code: "KE", dial: "+254", flag: "🇰🇪", format: "### ### ###" },
    { name: "Kuwait", code: "KW", dial: "+965", flag: "🇰🇼", format: "#### ####" },
    { name: "Kyrgyzstan", code: "KG", dial: "+996", flag: "🇰🇬", format: "### ### ###" },
    { name: "Latvia", code: "LV", dial: "+371", flag: "🇱🇻", format: "## ### ###" },
    { name: "Lebanon", code: "LB", dial: "+961", flag: "🇱🇧", format: "## ### ###" },
    { name: "Libya", code: "LY", dial: "+218", flag: "🇱🇾", format: "## ### ####" },
    { name: "Lithuania", code: "LT", dial: "+370", flag: "🇱🇹", format: "### ## ###" },
    { name: "Luxembourg", code: "LU", dial: "+352", flag: "🇱🇺", format: "### ### ###" },
    { name: "Malaysia", code: "MY", dial: "+60", flag: "🇲🇾", format: "## #### ####" },
    { name: "Malta", code: "MT", dial: "+356", flag: "🇲🇹", format: "#### ####" },
    { name: "Mexico", code: "MX", dial: "+52", flag: "🇲🇽", format: "### ### ####" },
    { name: "Moldova", code: "MD", dial: "+373", flag: "🇲🇩", format: "## ### ###" },
    { name: "Mongolia", code: "MN", dial: "+976", flag: "🇲🇳", format: "#### ####" },
    { name: "Montenegro", code: "ME", dial: "+382", flag: "🇲🇪", format: "## ### ###" },
    { name: "Morocco", code: "MA", dial: "+212", flag: "🇲🇦", format: "### ### ###" },
    { name: "Nepal", code: "NP", dial: "+977", flag: "🇳🇵", format: "### #######" },
    { name: "Netherlands", code: "NL", dial: "+31", flag: "🇳🇱", format: "## ### ####" },
    { name: "New Zealand", code: "NZ", dial: "+64", flag: "🇳🇿", format: "## ### ####" },
    { name: "Nigeria", code: "NG", dial: "+234", flag: "🇳🇬", format: "### ### ####" },
    { name: "North Macedonia", code: "MK", dial: "+389", flag: "🇲🇰", format: "## ### ###" },
    { name: "Norway", code: "NO", dial: "+47", flag: "🇳🇴", format: "### ## ###" },
    { name: "Oman", code: "OM", dial: "+968", flag: "🇴🇲", format: "#### ####" },
    { name: "Pakistan", code: "PK", dial: "+92", flag: "🇵🇰", format: "### #######" },
    { name: "Panama", code: "PA", dial: "+507", flag: "🇵🇦", format: "#### ####" },
    { name: "Paraguay", code: "PY", dial: "+595", flag: "🇵🇾", format: "### ### ###" },
    { name: "Peru", code: "PE", dial: "+51", flag: "🇵🇪", format: "### ### ###" },
    { name: "Philippines", code: "PH", dial: "+63", flag: "🇵🇭", format: "### ### ####" },
    { name: "Poland", code: "PL", dial: "+48", flag: "🇵🇱", format: "### ### ###" },
    { name: "Portugal", code: "PT", dial: "+351", flag: "🇵🇹", format: "### ### ###" },
    { name: "Qatar", code: "QA", dial: "+974", flag: "🇶🇦", format: "#### ####" },
    { name: "Romania", code: "RO", dial: "+40", flag: "🇷🇴", format: "### ### ###" },
    { name: "Saudi Arabia", code: "SA", dial: "+966", flag: "🇸🇦", format: "## ### ####" },
    { name: "Serbia", code: "RS", dial: "+381", flag: "🇷🇸", format: "## ### ####" },
    { name: "Singapore", code: "SG", dial: "+65", flag: "🇸🇬", format: "#### ####" },
    { name: "Slovakia", code: "SK", dial: "+421", flag: "🇸🇰", format: "### ### ###" },
    { name: "Slovenia", code: "SI", dial: "+386", flag: "🇸🇮", format: "## ### ###" },
    { name: "South Africa", code: "ZA", dial: "+27", flag: "🇿🇦", format: "## ### ####" },
    { name: "South Korea", code: "KR", dial: "+82", flag: "🇰🇷", format: "## #### ####" },
    { name: "Spain", code: "ES", dial: "+34", flag: "🇪🇸", format: "### ### ###" },
    { name: "Sri Lanka", code: "LK", dial: "+94", flag: "🇱🇰", format: "## ### ####" },
    { name: "Sweden", code: "SE", dial: "+46", flag: "🇸🇪", format: "## ### ## ##" },
    { name: "Switzerland", code: "CH", dial: "+41", flag: "🇨🇭", format: "## ### ## ##" },
    { name: "Syria", code: "SY", dial: "+963", flag: "🇸🇾", format: "### ### ###" },
    { name: "Taiwan", code: "TW", dial: "+886", flag: "🇹🇼", format: "### ### ###" },
    { name: "Thailand", code: "TH", dial: "+66", flag: "🇹🇭", format: "## ### ####" },
    { name: "Tunisia", code: "TN", dial: "+216", flag: "🇹🇳", format: "## ### ###" },
    { name: "Turkey", code: "TR", dial: "+90", flag: "🇹🇷", format: "### ### ## ##" },
    { name: "Turkmenistan", code: "TM", dial: "+993", flag: "🇹🇲", format: "## ### ###" },
    { name: "Ukraine", code: "UA", dial: "+380", flag: "🇺🇦", format: "## ###-##-##" },
    { name: "United Arab Emirates", code: "AE", dial: "+971", flag: "🇦🇪", format: "## ### ####" },
    { name: "United Kingdom", code: "GB", dial: "+44", flag: "🇬🇧", format: "#### ######" },
    { name: "United States", code: "US", dial: "+1", flag: "🇺🇸", format: "(###) ###-####" },
    { name: "Uruguay", code: "UY", dial: "+598", flag: "🇺🇾", format: "#### ####" },
    { name: "Uzbekistan", code: "UZ", dial: "+998", flag: "🇺🇿", format: "## ### ## ##" },
    { name: "Venezuela", code: "VE", dial: "+58", flag: "🇻🇪", format: "### ### ####" },
    { name: "Vietnam", code: "VN", dial: "+84", flag: "🇻🇳", format: "### ### ####" },
    { name: "Yemen", code: "YE", dial: "+967", flag: "🇾🇪", format: "### ### ###" },
]

// --- Helpers --------------------------------------------------------------

const maxDigitsOf = (pattern: string) => (pattern.match(/#/g) || []).length

const formatDigits = (digits: string, pattern: string): string => {
    let out = ""
    let i = 0
    for (const ch of pattern) {
        if (i >= digits.length) break
        if (ch === "#") {
            out += digits[i]
            i++
        } else {
            out += ch
        }
    }
    return out
}

// --- Component ------------------------------------------------------------

export default function PhoneInput({
    name = "phone",
    defaultCountryCode = "UA",
    placeholder = "Enter phone number",
    searchPlaceholder = "Search country...",
    onChange,
    required = false,
    requireComplete = true,
    errorMessage = "Please enter your phone number",
    incompleteMessage = "Please enter a complete phone number",
    errorColor = "#DC2626",
    borderColor = "#E5E7EB",
    focusBorderColor = "#2563EB",
    backgroundColor = "#FFFFFF",
    textColor = "#111827",
    placeholderColor = "#999999",
    dropdownBackgroundColor = "#FFFFFF",
    dropdownHoverColor = "#F3F4F6",
    borderRadius = 10,
    fontSize = 14,
    fontFamily = "Inter, system-ui, sans-serif",
    dropdownMaxHeight = 260,
}: PhoneInputProps) {
    const initialCountry = useMemo<Country>(() => {
        return (
            COUNTRIES.find((c) => c.code === defaultCountryCode) ||
            COUNTRIES.find((c) => c.code === "UA") ||
            COUNTRIES[0]
        )
    }, [defaultCountryCode])

    const [country, setCountry] = useState<Country>(initialCountry)
    const [digits, setDigits] = useState("")
    const [isOpen, setIsOpen] = useState(false)
    const [search, setSearch] = useState("")
    const [isFocused, setIsFocused] = useState(false)
    const [touched, setTouched] = useState(false)

    const rootRef = useRef<HTMLDivElement>(null)
    const searchRef = useRef<HTMLInputElement>(null)
    const validityRef = useRef<HTMLInputElement>(null)

    const instanceId = useMemo(
        () => `phone-input-${Math.random().toString(36).slice(2, 9)}`,
        []
    )

    const maxDigits = maxDigitsOf(country.format)
    const formatted = formatDigits(digits, country.format)
    const fullNumber = `${country.dial}${digits}`

    const isEmpty = digits.length === 0
    const isComplete = digits.length === maxDigits
    const isInvalid = required && (isEmpty || (requireComplete && !isComplete))
    const activeMessage = isEmpty ? errorMessage : incompleteMessage
    const showError = isInvalid && touched

    const isInvalidRef = useRef(isInvalid)
    isInvalidRef.current = isInvalid

    useEffect(() => {
        const el = validityRef.current
        if (!el) return
        el.setCustomValidity(isInvalid ? activeMessage : "")
    }, [isInvalid, activeMessage])

    useEffect(() => {
        const el = validityRef.current
        if (!el) return
        const onInvalid = () => setTouched(true)
        el.addEventListener("invalid", onInvalid)
        return () => el.removeEventListener("invalid", onInvalid)
    }, [])

    useEffect(() => {
        const form = rootRef.current?.closest("form")
        if (!form) return
        const onSubmit = (e: Event) => {
            if (!isInvalidRef.current) return
            e.preventDefault()
            e.stopPropagation()
            if (typeof (e as any).stopImmediatePropagation === "function") {
                ;(e as any).stopImmediatePropagation()
            }
            setTouched(true)
            rootRef.current
                ?.querySelector<HTMLInputElement>('input[type="tel"]')
                ?.focus()
        }
        form.addEventListener("submit", onSubmit, true)
        return () => form.removeEventListener("submit", onSubmit, true)
    }, [])

    useEffect(() => {
        setCountry(initialCountry)
        setDigits((prev) => prev.slice(0, maxDigitsOf(initialCountry.format)))
    }, [initialCountry])

    useEffect(() => {
        if (!isOpen) return
        const onDocMouseDown = (e: MouseEvent) => {
            if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
                setIsOpen(false)
            }
        }
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setIsOpen(false)
        }
        document.addEventListener("mousedown", onDocMouseDown)
        document.addEventListener("keydown", onKey)
        return () => {
            document.removeEventListener("mousedown", onDocMouseDown)
            document.removeEventListener("keydown", onKey)
        }
    }, [isOpen])

    useEffect(() => {
        if (isOpen) {
            setSearch("")
            const id = window.setTimeout(() => searchRef.current?.focus(), 0)
            return () => window.clearTimeout(id)
        }
    }, [isOpen])

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase()
        if (!q) return COUNTRIES
        return COUNTRIES.filter(
            (c) =>
                c.name.toLowerCase().includes(q) ||
                c.code.toLowerCase().includes(q) ||
                c.dial.includes(q)
        )
    }, [search])

    const emitChange = (c: Country, d: string) => {
        if (typeof onChange !== "function") return
        onChange({
            country: c,
            phone: formatDigits(d, c.format),
            digits: d,
            fullNumber: `${c.dial}${d}`,
            isComplete: d.length === maxDigitsOf(c.format),
            isValid: !(
                required &&
                (d.length === 0 ||
                    (requireComplete && d.length !== maxDigitsOf(c.format)))
            ),
        })
    }

    const handleInputChange = (raw: string) => {
        const newDigits = raw.replace(/\D/g, "").slice(0, maxDigits)
        let finalDigits = newDigits

        if (
            newDigits.length === digits.length &&
            raw.length < formatted.length &&
            finalDigits.length > 0
        ) {
            finalDigits = finalDigits.slice(0, -1)
        }

        setDigits(finalDigits)
        if (finalDigits.length > 0) setTouched(true)
        emitChange(country, finalDigits)
    }

    const handleSelectCountry = (c: Country) => {
        const trimmed = digits.slice(0, maxDigitsOf(c.format))
        setCountry(c)
        setDigits(trimmed)
        setIsOpen(false)
        emitChange(c, trimmed)
    }

    const activeBorderColor = showError
        ? errorColor
        : isFocused
          ? focusBorderColor
          : borderColor

    return (
        <div
            ref={rootRef}
            style={{
                position: "relative",
                width: "100%",
                fontFamily,
                boxSizing: "border-box",
            }}
        >
            <style>{`
                .${instanceId}::placeholder { color: ${placeholderColor}; opacity: 1; }
                .${instanceId}::-webkit-input-placeholder { color: ${placeholderColor}; }
                .${instanceId}::-moz-placeholder { color: ${placeholderColor}; opacity: 1; }
                .${instanceId}:-ms-input-placeholder { color: ${placeholderColor}; }
            `}</style>

            {name && (
                <input type="hidden" name={name} value={fullNumber} readOnly />
            )}

            <input
                ref={validityRef}
                type="text"
                tabIndex={-1}
                aria-hidden="true"
                value={digits}
                required={required}
                readOnly
                onFocus={(e) => e.target.blur()}
                style={{
                    position: "absolute",
                    width: 1,
                    height: 1,
                    opacity: 0,
                    padding: 0,
                    margin: 0,
                    border: "none",
                    bottom: 0,
                    left: "50%",
                    pointerEvents: "none",
                }}
            />

            <div
                style={{
                    display: "flex",
                    alignItems: "stretch",
                    height: "100%",
                    minHeight: 56,
                    backgroundColor,
                    border: `1px solid ${activeBorderColor}`,
                    borderRadius,
                    overflow: "hidden",
                    transition: "border-color 120ms ease",
                    fontSize,
                }}
            >
                <button
                    type="button"
                    onClick={() => setIsOpen((v) => !v)}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "0 12px",
                        background: "transparent",
                        border: "none",
                        borderRight: `1px solid ${showError ? errorColor : borderColor}`,
                        cursor: "pointer",
                        color: textColor,
                        fontSize,
                        fontFamily: "inherit",
                        outline: "none",
                        whiteSpace: "nowrap",
                    }}
                >
                    <span style={{ fontSize: fontSize + 4, lineHeight: 1 }}>
                        {country.flag}
                    </span>
                    <span>{country.dial}</span>
                    <svg
                        width="10"
                        height="10"
                        viewBox="0 0 10 10"
                        style={{
                            transform: isOpen ? "rotate(180deg)" : "none",
                            transition: "transform 120ms ease",
                            marginLeft: 2,
                        }}
                    >
                        <path
                            d="M2 3.5L5 6.5L8 3.5"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>

                <input
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    className={instanceId}
                    value={formatted}
                    maxLength={country.format.length}
                    placeholder={placeholder}
                    aria-invalid={showError}
                    onChange={(e) => handleInputChange(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => {
                        setIsFocused(false)
                        setTouched(true)
                    }}
                    style={{
                        flex: 1,
                        padding: "0 12px",
                        border: "none",
                        outline: "none",
                        background: "transparent",
                        color: textColor,
                        fontSize,
                        fontFamily: "inherit",
                        minWidth: 0,
                    }}
                />
            </div>

            {showError && (
                <div
                    style={{
                        marginTop: 6,
                        color: errorColor,
                        fontSize: Math.max(fontSize - 2, 11),
                        fontFamily: "inherit",
                        lineHeight: 1.3,
                    }}
                >
                    {activeMessage}
                </div>
            )}

            {isOpen && (
                <div
                    style={{
                        position: "absolute",
                        top: "calc(100% + 4px)",
                        left: 0,
                        right: 0,
                        backgroundColor: dropdownBackgroundColor,
                        border: `1px solid ${borderColor}`,
                        borderRadius,
                        boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                        zIndex: 1000,
                        overflow: "hidden",
                    }}
                >
                    <div
                        style={{
                            padding: 8,
                            borderBottom: `1px solid ${borderColor}`,
                        }}
                    >
                        <input
                            ref={searchRef}
                            type="text"
                            className={instanceId}
                            placeholder={searchPlaceholder}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{
                                width: "100%",
                                boxSizing: "border-box",
                                padding: "8px 10px",
                                border: `1px solid ${borderColor}`,
                                borderRadius: Math.max(borderRadius - 2, 4),
                                outline: "none",
                                fontSize: Math.max(fontSize - 1, 11),
                                fontFamily: "inherit",
                                color: textColor,
                                background: "transparent",
                            }}
                        />
                    </div>

                    <div
                        style={{
                            maxHeight: dropdownMaxHeight,
                            overflowY: "auto",
                            overscrollBehavior: "contain",
                            WebkitOverflowScrolling: "touch",
                        }}
                    >
                        {filtered.length === 0 ? (
                            <div
                                style={{
                                    padding: 16,
                                    color: placeholderColor,
                                    fontSize,
                                    textAlign: "center",
                                }}
                            >
                                No countries found
                            </div>
                        ) : (
                            filtered.map((c) => {
                                const isSelected = c.code === country.code
                                return (
                                    <button
                                        key={c.code}
                                        type="button"
                                        onClick={() => handleSelectCountry(c)}
                                        onMouseEnter={(e) => {
                                            ;(e.currentTarget as HTMLButtonElement).style.background = dropdownHoverColor
                                        }}
                                        onMouseLeave={(e) => {
                                            ;(e.currentTarget as HTMLButtonElement).style.background = isSelected
                                                ? dropdownHoverColor
                                                : "transparent"
                                        }}
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 10,
                                            width: "100%",
                                            padding: "10px 12px",
                                            background: isSelected ? dropdownHoverColor : "transparent",
                                            border: "none",
                                            cursor: "pointer",
                                            fontSize,
                                            fontFamily: "inherit",
                                            color: textColor,
                                            textAlign: "left",
                                        }}
                                    >
                                        <span style={{ fontSize: fontSize + 4, lineHeight: 1 }}>
                                            {c.flag}
                                        </span>
                                        <span
                                            style={{
                                                flex: 1,
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {c.name}
                                        </span>
                                        <span style={{ color: placeholderColor }}>
                                            {c.dial}
                                        </span>
                                    </button>
                                )
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
