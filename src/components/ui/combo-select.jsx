import React, { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

/**
 * Liste déroulante unique de l'application (remplace les <select> natifs,
 * dont la liste est dessinée différemment par chaque navigateur).
 * Le rendu de la liste vient de globals.css, section « LISTES DÉROULANTES ».
 *
 * options : [{ value: string, label: string }]
 * searchable : affiche un champ de recherche (par défaut au-delà de 8 options)
 * className / style : apparence du bouton, pour l'accorder aux champs de la page
 */
export function ComboSelect({
  value,
  onValueChange,
  options,
  placeholder = "Sélectionnez...",
  searchPlaceholder = "Rechercher...",
  emptyText = "Aucun résultat.",
  searchable,
  className,
  style,
  minWidth = 200,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);
  const showSearch = searchable ?? options.length > 8;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          disabled={disabled}
          className={className}
          style={{
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
            width: "100%", textAlign: "left", cursor: disabled ? "not-allowed" : "pointer",
            ...style,
          }}
        >
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", ...(selected ? {} : { color: "#6b7280" }) }}>
            {selected ? selected.label : placeholder}
          </span>
          <ChevronsUpDown style={{ width: 16, height: 16, flexShrink: 0, color: "#9ca3af" }} />
        </button>
      </PopoverTrigger>
      <PopoverContent
        data-combobox-popover
        align="start"
        style={{ width: "var(--radix-popover-trigger-width)", minWidth, padding: 0 }}
      >
        <Command>
          {showSearch && <CommandInput placeholder={searchPlaceholder} />}
          <CommandList style={{ maxHeight: 320 }}>
            <CommandEmpty style={{ padding: 20, textAlign: "center", fontSize: 14 }}>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((opt) => (
                <CommandItem
                  key={opt.value}
                  value={`${opt.label} ${opt.value}`}
                  onSelect={() => { onValueChange(opt.value); setOpen(false); }}
                  style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" }}
                >
                  <Check style={{ width: 16, height: 16, color: "#3b82f6", flexShrink: 0, opacity: opt.value === value ? 1 : 0 }} />
                  <span>{opt.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
