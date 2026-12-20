import SvgIcon from "@mui/material/SvgIcon";

const PATHS: Record<string, string> = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  "record-time-entry": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v8M8 12h8",
  "review-entries":
    "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 9h18M8 13h9M8 16.5h6",
  menu: "M4 7h16M4 12h16M4 17h16",
  account: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6",
};

/** A line icon for an area, or for "home" and "account". */
export function AreaIcon({ name }: { name: string }) {
  return (
    <SvgIcon
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      sx={{ fontSize: 20 }}
    >
      <path d={PATHS[name] ?? ""} />
    </SvgIcon>
  );
}
