import { useEffect, RefObject } from "react";

/**
 * Custom hook to handle clicks outside of a given element.
 * @param ref - The element ref to monitor for outside clicks.
 * @param onOutsideClick - Callback to trigger when an outside click is detected.
 */
const useOutsideClick = (
  ref: RefObject<HTMLElement>,
  onOutsideClick: () => void,
) => {
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onOutsideClick();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [ref, onOutsideClick]);
};

export default useOutsideClick;
