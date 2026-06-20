# 📞 React Phone Input

A phone number input component with international country selector, automatic formatting masks, and built-in validation. Zero dependencies beyond React.

## Features

- **100+ countries** with flag emojis, dial codes, and formatting masks
- **Auto-formatting** — numbers are formatted as you type (e.g. `(###) ###-####` for US)
- **Searchable dropdown** — filter countries by name, code, or dial code
- **Built-in validation** — required field support with customizable error messages
- **Form integration** — works with native HTML forms, hidden input carries the full number
- **Fully customizable** — colors, fonts, border radius, and more via props
- **Accessible** — ARIA attributes, keyboard navigation (Escape to close), focus management
- **Zero dependencies** — only React as a peer dependency
- **TypeScript** — fully typed props, change payload, and country data

## Installation

```bash
npm install react-phone-input-international
```

Or just copy `src/PhoneInput.tsx` into your project.

## Usage

```tsx
import { PhoneInput } from "react-phone-input-international"

function ContactForm() {
  return (
    <form>
      <PhoneInput
        defaultCountryCode="US"
        required
        onChange={(data) => {
          console.log(data.fullNumber) // "+14155551234"
          console.log(data.isComplete) // true
        }}
      />
    </form>
  )
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `name` | `string` | `"phone"` | Form field name attribute |
| `defaultCountryCode` | `string` | `"UA"` | Default country (ISO 3166-1 alpha-2) |
| `placeholder` | `string` | `"Enter phone number"` | Input placeholder text |
| `searchPlaceholder` | `string` | `"Search country..."` | Dropdown search placeholder |
| `onChange` | `function` | — | Callback on value/country change |
| `required` | `boolean` | `false` | Whether the field is required |
| `requireComplete` | `boolean` | `true` | Require full number length |
| `errorMessage` | `string` | `"Please enter your phone number"` | Error when empty |
| `incompleteMessage` | `string` | `"Please enter a complete phone number"` | Error when incomplete |
| `errorColor` | `string` | `#DC2626` | Error state color |
| `borderColor` | `string` | `#E5E7EB` | Default border color |
| `focusBorderColor` | `string` | `#2563EB` | Border color on focus |
| `backgroundColor` | `string` | `#FFFFFF` | Input background |
| `textColor` | `string` | `#111827` | Text color |
| `placeholderColor` | `string` | `#999999` | Placeholder text color |
| `dropdownBackgroundColor` | `string` | `#FFFFFF` | Dropdown background |
| `dropdownHoverColor` | `string` | `#F3F4F6` | Dropdown hover color |
| `borderRadius` | `number` | `10` | Border radius in px |
| `fontSize` | `number` | `14` | Font size in px |
| `fontFamily` | `string` | `"Inter, system-ui, sans-serif"` | Font family |
| `dropdownMaxHeight` | `number` | `260` | Max dropdown height in px |

## onChange Payload

```ts
{
  country: Country      // Selected country object
  phone: string         // Formatted national number
  digits: string        // Raw digits only
  fullNumber: string    // Dial code + digits, e.g. "+380671234567"
  isComplete: boolean   // Whether all digits are filled
  isValid: boolean      // Validation state
}
```

## Exports

```ts
import PhoneInput, { COUNTRIES } from "react-phone-input-international"
import type { PhoneInputProps, PhoneChangePayload, Country } from "react-phone-input-international"
```

- `PhoneInput` — the component (default export)
- `COUNTRIES` — array of all supported countries
- `PhoneInputProps` — props type
- `PhoneChangePayload` — onChange callback payload type
- `Country` — single country entry type

## License

MIT
