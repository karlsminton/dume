import path from 'node:path'

export default [
    {
        entry: ['./src/index.ts'],
        module: {
            rules: [
                {
                    test: /\.ts$/,
                    loader: 'ts-loader',
                    exclude: /node_modules/,
                },
            ],
        },
        externalsPresets: { node: true },
        resolve: {
            extensions: ['.ts', '.js'],
            extensionAlias: {
                ".js": ['.ts', '.js'],
                ".cjs": ['.cts', '.cjs'],
                ".mjs": ['.mts', '.mjs']
            },
            alias: {
                '@src': path.resolve('./src/')
            }
        },
        plugins: [],
        output: {
            filename: "index.js",
            path: path.resolve("dist"),
            clean: true,
        },
        target: 'web',
        devtool: 'inline-source-map',
        mode: "development",
        optimization: { minimize: false },
        watch: false,
	    externals: [],
    },
];

