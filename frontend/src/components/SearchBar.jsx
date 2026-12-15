import { Search, X } from "lucide-react";

export default function SearchBar({ value, onChange, placeholder = "Search materials..." }) {
  return (
    <div className="search-field">
      <Search size={17} />
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} />
      {value && <button type="button" className="clear-search" aria-label="Clear search" onClick={() => onChange("")}><X size={15} /></button>}
    </div>
  );
}
