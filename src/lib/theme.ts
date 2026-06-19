import { createTheme } from "@mui/material/styles";
import type { } from '@mui/x-date-pickers/themeAugmentation';

declare module "@mui/material/Button" {
    interface ButtonPropsVariantOverrides {
        secondary: true;
        danger: true;
        dashed: true;
    }
}

const theme = createTheme({
    palette: {
        primary: {
            main: "#4f7df0",
        },
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    height: 40,
                    fontFamily: "inherit",
                    fontSize: "13px",
                    fontWeight: 500,
                    textTransform: "none",
                    boxShadow: "none",
                    padding: "0 20px",
                    "&:hover": { boxShadow: "none" },
                    "&:active": { boxShadow: "none" },
                },
            },
            variants: [
                {
                    props: { variant: "secondary" },
                    style: {
                        color: "#7a6f64",
                        background: "transparent",
                        "&:hover": {
                            background: "#f7f4ec",
                            color: "#1b1612",
                        },
                    },
                },
                {
                    props: { variant: "danger" },
                    style: {
                        background: "#c41d3b",
                        color: "#fff",
                        "&:hover": {
                            background: "#a8192f",
                        },
                        "&.Mui-disabled": {
                            background: "#c41d3b",
                            color: "#fff",
                            opacity: 0.6,
                        },
                    },
                },
                {
                    props: { variant: "dashed" },
                    style: {
                        background: "transparent",
                        color: "#4f7df0",
                        border: "1px dashed #e0dbd2",
                        "&:hover": {
                            background: "rgba(79, 125, 240, 0.12)",
                            borderColor: "transparent",
                        },
                        "&.Mui-disabled": {
                            color: "#4f7df0",
                            border: "1px dashed #e0dbd2",
                            opacity: 0.6,
                        },
                    },
                },
            ],
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    background: "#fff",
                    "& .MuiOutlinedInput-root fieldset": {
                        borderColor: "#e0dbd2",
                    },
                    "& .MuiOutlinedInput-root:hover fieldset": {
                        borderColor: "#e0dbd2",
                    },
                    "& .MuiOutlinedInput-root.Mui-focused fieldset": {
                        borderColor: "#b3a89b",
                        borderWidth: "1px",
                    },
                    "& .MuiInputLabel-root.Mui-focused": {
                        color: "#7a6f64",
                    },
                    "& input::placeholder": {
                        color: "#b3a89b",
                        opacity: 1,
                    },
                },
            },
        },
        MuiInputLabel: {
            styleOverrides: {
                root: {
                    "&.Mui-focused": {
                        color: "#7a6f64",
                    },
                },
            },
        },
        MuiPickersOutlinedInput: {
            styleOverrides: {
                root: {
                    background: "#fff",
                    "& .MuiPickersOutlinedInput-notchedOutline": {
                        borderColor: "#e0dbd2",
                    },
                    "&:hover .MuiPickersOutlinedInput-notchedOutline": {
                        borderColor: "#e0dbd2",
                    },
                    "&&.Mui-focused .MuiPickersOutlinedInput-notchedOutline": {
                        borderColor: "#b3a89b",
                        borderWidth: "1px",
                    },
                },
            },
        },
        MuiToggleButtonGroup: {
            styleOverrides: {
                root: {
                    background: "#fff",
                    gap: "2px",
                    padding: "3px",
                    border: "1px solid #e8eaf1",
                    borderRadius: "10px"
                },
                grouped: {
                    border: "none",
                    borderRadius: "8px"
                },
            },
        },
        MuiToggleButton: {
            styleOverrides: {
                root: {
                    height: 32,
                    color: "#5a6178",
                    fontSize: "13px",
                    fontWeight: 600,
                    textTransform: "none",
                    padding: "0 13px",
                    "&.Mui-selected": {
                        background: "rgba(79, 125, 240, 0.12)",
                        color: "#4f7df0",
                        "&:hover": {
                            background: "rgba(79, 125, 240, 0.12)",
                            color: "#4f7df0"
                        },
                    },
                    "&:hover": {
                        background: "#fff",
                        color: "#1c2030"
                    },
                },
            },
        },
    },
});

export default theme;