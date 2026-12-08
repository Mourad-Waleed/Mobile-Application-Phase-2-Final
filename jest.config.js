module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/__tests__/**/*.test.{js,jsx}'],
  
  moduleNameMapper: {
    '\\.css$': '<rootDir>/__tests__/support/styleStub.js',
  },
};
