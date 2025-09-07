// Appium configuration for mobile device testing
exports.config = {
  // Test runner
  runner: 'local',
  
  // Specs
  specs: [
    './test/appium/**/*.test.js'
  ],
  
  // Capabilities
  capabilities: [{
    // Android configuration
    platformName: 'Android',
    'appium:deviceName': 'Android Device',
    'appium:platformVersion': '11.0',
    'appium:app': './android/app/build/outputs/apk/debug/app-debug.apk',
    'appium:automationName': 'UiAutomator2',
    'appium:newCommandTimeout': 240,
    'appium:androidInstallTimeout': 120000
  }],
  
  // Test settings
  logLevel: 'info',
  bail: 0,
  baseUrl: 'http://localhost',
  waitforTimeout: 10000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,
  
  // Services
  services: ['appium'],
  
  // Framework
  framework: 'mocha',
  reporters: ['spec'],
  
  // Hooks
  before: function (capabilities, specs) {
    console.log('Starting Appium tests...');
  },
  
  after: function (result, capabilities, specs) {
    console.log('Appium tests completed');
  }
};
