import { extendTheme } from "@chakra-ui/react";

const config = {
    initialColorMode: "dark",
    useSystemColorMode: false,
};

const colors = {
    brand: {
        50: "#e3f9e5",
        100: "#c1eac5",
        200: "#a3d9a5",
        300: "#7bc47f",
        400: "#57a95b",
        500: "#388e3c", // Base green
        600: "#2e7d32",
        700: "#1b5e20",
        800: "#003300",
        900: "#001e00",
    },
};

const theme = extendTheme({ config, colors });

export default theme;
