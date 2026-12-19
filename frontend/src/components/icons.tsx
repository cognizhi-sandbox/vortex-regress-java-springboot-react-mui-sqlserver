import SvgIcon, { type SvgIconProps } from "@mui/material/SvgIcon";

/** The line icons of the design, drawn as MUI SvgIcons so they take the theme's colours. */
function Line({ paths, ...props }: { paths: string[] } & SvgIconProps) {
  return (
    <SvgIcon
      {...props}
      style={{ fill: "none", ...props.style }}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths.map((p) => (
        <path key={p} d={p} />
      ))}
    </SvgIcon>
  );
}

export const HomeIcon = (p: SvgIconProps) => (
  <Line paths={["M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"]} {...p} />
);
export const ClockIcon = (p: SvgIconProps) => (
  <Line paths={["M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16z", "M12 9v4l2.5 2.5M9 2h6"]} {...p} />
);
export const ChartIcon = (p: SvgIconProps) => (
  <Line paths={["M3 3v18h18", "M7 15v2M11 11v6M15 8v9M19 12v5"]} {...p} />
);
export const ShieldIcon = (p: SvgIconProps) => (
  <Line paths={["M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z", "m9 12 2 2 4-4"]} {...p} />
);
export const ArrowIcon = (p: SvgIconProps) => <Line paths={["M5 12h14M13 6l6 6-6 6"]} {...p} />;
export const PlusIcon = (p: SvgIconProps) => <Line paths={["M12 5v14M5 12h14"]} {...p} />;
export const MenuIcon = (p: SvgIconProps) => <Line paths={["M4 6h16M4 12h16M4 18h16"]} {...p} />;
export const InboxIcon = (p: SvgIconProps) => (
  <Line
    paths={[
      "M22 12h-6l-2 3h-4l-2-3H2",
      "M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z",
    ]}
    {...p}
  />
);
export const AlertIcon = (p: SvgIconProps) => (
  <Line paths={["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M12 8v5M12 16.5v.5"]} {...p} />
);
export const RetryIcon = (p: SvgIconProps) => (
  <Line
    paths={["M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5", "M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"]}
    {...p}
  />
);
export const SignOutIcon = (p: SvgIconProps) => (
  <Line paths={["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"]} {...p} />
);
export const CloseIcon = (p: SvgIconProps) => <Line paths={["M6 6l12 12M18 6 6 18"]} {...p} />;
