import commonjs from "@rollup/plugin-commonjs";
import nodeResolve from "@rollup/plugin-node-resolve";
import terser from "@rollup/plugin-terser";
import typescript from "@rollup/plugin-typescript";
import path from "node:path";
import url from "node:url";

const isWatching = !!process.env.ROLLUP_WATCH;

/**
 * One bundle per plugin: "MRadmin" for players and "MRadmin Team" - both from the same source (src/shared, src/lib).
 * @returns {import('rollup').RollupOptions}
 */
function bundle(input, sdPlugin) {
	return {
		input,
		output: {
			file: `${sdPlugin}/bin/plugin.js`,
			sourcemap: isWatching,
			sourcemapPathTransform: (relativeSourcePath, sourcemapPath) =>
				url.pathToFileURL(path.resolve(path.dirname(sourcemapPath), relativeSourcePath)).href,
		},
		plugins: [
			{
				name: "watch-externals",
				buildStart() {
					this.addWatchFile(`${sdPlugin}/manifest.json`);
				},
			},
			typescript({ mapRoot: isWatching ? "./" : undefined }),
			nodeResolve({ browser: false, exportConditions: ["node"], preferBuiltins: true }),
			commonjs(),
			!isWatching && terser(),
			{
				name: "emit-module-package-file",
				generateBundle() {
					this.emitFile({ fileName: "package.json", source: `{ "type": "module" }`, type: "asset" });
				},
			},
		],
	};
}

export default [
	bundle("src/player/plugin.ts", "at.marcelr.mradmin.sdPlugin"),
	bundle("src/team/plugin.ts", "at.marcelr.mradmin.team.sdPlugin"),
];
