import "@mdi/font/css/materialdesignicons.css";
import "vuetify/styles";
import { createVuetify } from "vuetify";
const infokesDarkTheme = {
    dark: true,
    colors: {
        background: "#0F172A",
        surface: "#111827",
        "surface-variant": "#1E293B",
        primary: "#38BDF8",
        secondary: "#A855F7",
        success: "#22C55E",
        info: "#38BDF8",
        warning: "#F97316",
        error: "#EF4444"
    }
};
export const vuetify = createVuetify({
    defaults: {
        VAlert: {
            rounded: "lg",
            border: "start",
            variant: "tonal"
        },
        VBtn: {
            rounded: "lg",
            variant: "tonal",
            color: "primary"
        },
        VCard: {
            rounded: "xl",
            elevation: 6
        },
        VList: {
            rounded: "lg",
            density: "comfortable"
        },
        VSheet: {
            color: "transparent"
        }
    },
    theme: {
        defaultTheme: "dark",
        themes: {
            dark: infokesDarkTheme
        }
    }
});
