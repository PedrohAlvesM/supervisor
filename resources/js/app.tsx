import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import ThemeWrapper from './Components/themeWrapper';
import { ConfigProvider } from './configContext';
import { StrictMode } from 'react';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <ConfigProvider>
                <ThemeWrapper>
                    <StrictMode>
                        <App {...props} />
                    </StrictMode>
                </ThemeWrapper>
            </ConfigProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});
