import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';
export default defineConfig({
    base: '/corex.arena/',
    plugins:[react()],
    server:{
        proxy:{
            '/api':'http://localhost/corex-arena',
        },
    },
});
