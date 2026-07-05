import type { KeyboardEvent } from "react";

type Field = HTMLInputElement | HTMLTextAreaElement;


export function handleClipboardShortcuts(e: KeyboardEvent<Field>) {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
  const el = e.currentTarget;

  switch (e.code) {
    case "KeyA":
      e.preventDefault();
      el.select();
      break;
    case "KeyC":
      e.preventDefault();
      document.execCommand("copy");
      break;
    case "KeyX":
      e.preventDefault();
      document.execCommand("cut");
      break;
    case "KeyV":
      e.preventDefault();
      navigator.clipboard
        .readText()
        .then((text) => document.execCommand("insertText", false, text))
        .catch(() => {
          /* Firefox blocks readText from web pages — silently skip */
        });
      break;
    default:
      break;
  }
}
