// Advanced Automated Testing Suite Configuration
import { Config } from '@wdio/types';

export const config: Config = {
  // Test runner configuration
  runner: 'local',
  
  // Specs and test organization
  specs: [
    './test/e2e/specs/**/*.test.js',
    './test/e2e/performance/**/*.test.js',
    './test/e2e/security/**/*.test.js'
  ],
  
  // Exclude specific files
  exclude: [
    './test/e2e/specs/**/skip.*.js'
  ],

  // Multi-platform capabilities matrix
  capabilities: [
    // Android Phone - API 30
    {
      platformName: 'Android',
      'appium:deviceName': 'Pixel_API_30',
      'appium:platformVersion': '11.0',
      'appium:app': './android/app/build/outputs/apk/debug/app-debug.apk',
      'appium:automationName': 'UiAutomator2',
      'appium:newCommandTimeout': 300,
      'appium:androidInstallTimeout': 120000,
      'appium:autoGrantPermissions': true,
      'appium:noReset': false,
      'appium:fullReset': true,
      // Performance testing settings
      'appium:enablePerformanceLogging': true,
      'appium:chromeOptions': {
        args: ['--enable-logging', '--log-level=0']
      },
      maxInstances: 1
    },
    // Android Phone - API 33
    {
      platformName: 'Android',
      'appium:deviceName': 'Pixel_API_33',
      'appium:platformVersion': '13.0',
      'appium:app': './android/app/build/outputs/apk/debug/app-debug.apk',
      'appium:automationName': 'UiAutomator2',
      'appium:newCommandTimeout': 300,
      'appium:androidInstallTimeout': 120000,
      'appium:autoGrantPermissions': true,
      'appium:noReset': false,
      'appium:fullReset': true,
      maxInstances: 1
    },
    // Android Tablet
    {
      platformName: 'Android',
      'appium:deviceName': 'Tablet_API_30',
      'appium:platformVersion': '11.0',
      'appium:app': './android/app/build/outputs/apk/debug/app-debug.apk',
      'appium:automationName': 'UiAutomator2',
      'appium:newCommandTimeout': 300,
      'appium:androidInstallTimeout': 120000,
      'appium:autoGrantPermissions': true,
      maxInstances: 1
    }
  ],

  // Test configuration
  logLevel: 'info',
  outputDir: './test-results',
  bail: 0,
  baseUrl: 'http://localhost',
  waitforTimeout: 15000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,

  // Services and plugins
  services: [
    ['appium', {
      args: {
        address: 'localhost',
        port: 4723,
        relaxedSecurity: true,
        log: './test-results/appium.log'
      },
      logPath: './test-results/'
    }],
    ['chromedriver', {
      logFileName: 'chromedriver.log',
      outputDir: './test-results/'
    }]
  ],

  // Test framework
  framework: 'mocha',
  
  // Reporters for comprehensive test reporting
  reporters: [
    'spec',
    ['allure', {
      outputDir: './test-results/allure-results/',
      disableWebdriverStepsReporting: false,
      disableWebdriverScreenshotsReporting: false,
    }],
    ['junit', {
      outputDir: './test-results/junit/',
      outputFileFormat: function(options) {
        return `results-${options.cid}.xml`
      }
    }],
    ['html-nice', {
      outputDir: './test-results/html-reports/',
      filename: 'report.html',
      reportTitle: 'Mobile App Test Results',
      showInBrowser: false
    }]
  ],

  // Mocha configuration
  mochaOpts: {
    ui: 'bdd',
    timeout: 120000,
    require: ['ts-node/register']
  },

  // Hooks for advanced test management
  onPrepare: function (config, capabilities) {
    console.log('🚀 Starting test suite preparation...');
    
    // Create test results directory
    const fs = require('fs');
    if (!fs.existsSync('./test-results')) {
      fs.mkdirSync('./test-results', { recursive: true });
    }
    
    // Log test configuration
    console.log('📱 Testing on platforms:', capabilities.map(cap => 
      `${cap.platformName} ${cap['appium:platformVersion']}`
    ));
  },

  before: function (capabilities, specs) {
    console.log(`🎯 Starting tests on ${capabilities.platformName} ${capabilities['appium:platformVersion']}`);
    
    // Set global test timeout
    browser.setTimeout({
      implicit: 15000,
      pageLoad: 30000,
      script: 30000
    });

    // Add custom commands for advanced testing
    browser.addCommand('waitForElement', function (selector, timeout = 15000) {
      return $(selector).waitForExist({ timeout });
    });

    browser.addCommand('capturePerformanceMetrics', function () {
      if (capabilities.platformName === 'Android') {
        return browser.execute('mobile: getPerformanceData', {
          packageName: 'io.ionic.starter',
          dataType: 'cpuinfo'
        });
      }
    });

    browser.addCommand('simulateNetworkConditions', function (condition) {
      const conditions = {
        'slow': { downlink: 0.5, rtt: 2000 },
        'fast': { downlink: 10, rtt: 100 },
        'offline': { downlink: 0, rtt: 0 }
      };
      
      return browser.throttle(conditions[condition] || conditions.fast);
    });
  },

  beforeTest: function (test, context) {
    console.log(`🧪 Running test: ${test.title}`);
    
    // Take screenshot before each test
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `before-${test.title.replace(/\s+/g, '-')}-${timestamp}.png`;
    browser.saveScreenshot(`./test-results/screenshots/${filename}`);
  },

  afterTest: function (test, context, { error, result, duration, passed, retries }) {
    // Capture test results and artifacts
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const testName = test.title.replace(/\s+/g, '-');
    
    // Take screenshot after test
    const screenshotFile = `after-${testName}-${timestamp}.png`;
    browser.saveScreenshot(`./test-results/screenshots/${screenshotFile}`);
    
    // Capture page source on failure
    if (error) {
      const sourceFile = `error-${testName}-${timestamp}.xml`;
      require('fs').writeFileSync(
        `./test-results/page-source/${sourceFile}`,
        browser.getPageSource()
      );
      
      console.error(`❌ Test failed: ${test.title}`);
      console.error(`📄 Page source saved: ${sourceFile}`);
      console.error(`📸 Screenshot saved: ${screenshotFile}`);
    } else {
      console.log(`✅ Test passed: ${test.title} (${duration}ms)`);
    }

    // Collect performance metrics
    try {
      const metrics = browser.capturePerformanceMetrics();
      if (metrics) {
        require('fs').writeFileSync(
          `./test-results/performance/metrics-${testName}-${timestamp}.json`,
          JSON.stringify(metrics, null, 2)
        );
      }
    } catch (e) {
      console.log('ℹ️ Performance metrics not available for this platform');
    }
  },

  after: function (result, capabilities, specs) {
    console.log(`🏁 Completed tests on ${capabilities.platformName}`);
    
    // Clean up app data
    if (capabilities.platformName === 'Android') {
      browser.execute('mobile: shell', {
        command: 'pm clear io.ionic.starter'
      });
    }
  },

  onComplete: function (exitCode, config, capabilities, results) {
    console.log('📊 Test suite completed!');
    console.log(`📈 Total tests: ${results.total}`);
    console.log(`✅ Passed: ${results.passed}`);
    console.log(`❌ Failed: ${results.failed}`);
    console.log(`⏭️ Skipped: ${results.skipped}`);
    
    // Generate comprehensive test report
    const reportData = {
      summary: {
        total: results.total,
        passed: results.passed,
        failed: results.failed,
        skipped: results.skipped,
        duration: results.duration,
        timestamp: new Date().toISOString()
      },
      platforms: capabilities.map(cap => ({
        platform: cap.platformName,
        version: cap['appium:platformVersion'],
        device: cap['appium:deviceName']
      })),
      exitCode
    };
    
    require('fs').writeFileSync(
      './test-results/test-summary.json',
      JSON.stringify(reportData, null, 2)
    );
    
    // Optional: Upload results to test management system
    // uploadTestResults(reportData);
    
    console.log('📄 Detailed results saved to: ./test-results/');
  }
};

export default config;
