import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                main: "#022a9b",
                main_hover: "#1d4ed8",

                success: "#22c55e",
                warning: "#eab308",
                error: "#ef4444",

                background: {
                    light: "#f4f7ff",
                    dark: "#0a122d",
                    DEFAULT: "#f4f7ff"
                },
                foreground: {
                    light: "#0f1c3f",
                    dark: "#e0e6ff",
                    DEFAULT: "#0f1c3f"

                },
                table: {
                    head: {
                        light: '#e5e7eb',
                        dark: '#1e293b', 
                    },
                    row: {
                        light: {
                            even: '#e5e7ef',
                            odd: '#ffffff',
                        },
                        dark: {
                            even: '#1f2937',
                            odd: '#111827', 
                        },
                    },
                },
            },
        },
    },

    plugins: [forms],
};
