
import { registerHooks } from 'node:module';
import { existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const fake = (name) => new URL(`./fakes/${name}.mjs`, import.meta.url).href;

const FAKES = {
  react: fake('react'),
  'react-native': fake('react-native'),
  'expo-camera': fake('expo-camera'),
  '../constants/images': fake('images'),
};


const PACKAGE_SPECIFIER_ALIASES = {
  'react-native-url-polyfill/auto':
    'react-native-url-polyfill/auto.js',
};

function findRelativeModule(specifier, parentURL) {
  if (!parentURL?.startsWith('file:')) {
    return null;
  }

  const basePath = fileURLToPath(
    new URL(specifier, parentURL),
  );

  const candidates = [
    basePath,
    `${basePath}.js`,
    `${basePath}.mjs`,
    `${basePath}.cjs`,
    join(basePath, 'index.js'),
    join(basePath, 'index.mjs'),
    join(basePath, 'index.cjs'),
  ];

  for (const candidate of candidates) {
    try {
      if (
        existsSync(candidate) &&
        statSync(candidate).isFile()
      ) {
        return pathToFileURL(candidate).href;
      }
    } catch {

    }
  }

  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {

    if (FAKES[specifier]) {
      return {
        url: FAKES[specifier],
        shortCircuit: true,
      };
    }

    const aliasedSpecifier =
      PACKAGE_SPECIFIER_ALIASES[specifier] ?? specifier;


    if (
      aliasedSpecifier.startsWith('.') &&
      !/\.(?:[cm]?js|json|node)$/i.test(aliasedSpecifier)
    ) {
      const resolvedURL = findRelativeModule(
        aliasedSpecifier,
        context.parentURL,
      );

      if (resolvedURL) {
        return nextResolve(resolvedURL, context);
      }
    }

    return nextResolve(aliasedSpecifier, context);
  },

  load(url, context, nextLoad) {

    const isSource =
      url.includes('/src/') && url.endsWith('.js');

    return nextLoad(
      url,
      isSource
        ? { ...context, format: 'module' }
        : context,
    );
  },
});
