const { test, expect } = require('@playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');
const { TestAutomationPage } = require('../pages/TestAutomationPage');
const { testData } = require('../utils/testData');

test.describe('Test Automation Practice', () => {
  let practicePage;

  test.beforeEach(async ({ page }) => {
    practicePage = new TestAutomationPage(page);
    await practicePage.navigate();
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      const screenshotsDirectory = path.resolve('screenshots');
      await fs.mkdir(screenshotsDirectory, { recursive: true });

      const safeTitle = testInfo.title.replace(/[^a-z0-9-_]+/gi, '-');
      const screenshotPath = path.join(
        screenshotsDirectory,
        `${testInfo.project.name}-worker-${testInfo.workerIndex}-retry-${testInfo.retry}-${safeTitle}.png`,
      );
      await page.screenshot({ path: screenshotPath, timeout: 30_000 });
      await testInfo.attach('failure-screenshot', {
        path: screenshotPath,
        contentType: 'image/png',
      });
    }
  });

  test('navigates to the application', async ({ page }) => {
    await test.step('Verify the application page', async () => {
      await expect(page).toHaveURL('https://testautomationpractice.blogspot.com/');
      await expect(practicePage.pageHeading).toBeVisible();
    });
  });

  test('fills the data-entry textboxes', async () => {
    await test.step('Fill and verify text fields', async () => {
      await practicePage.fillTextboxes(testData.textboxes);
      await expect(practicePage.nameInput).toHaveValue(testData.textboxes.name);
      await expect(practicePage.emailInput).toHaveValue(testData.textboxes.email);
      await expect(practicePage.phoneInput).toHaveValue(testData.textboxes.phone);
      await expect(practicePage.addressInput).toHaveValue(testData.textboxes.address);
    });
  });

  test('selects one gender radio button', async () => {
    await test.step('Select and verify Female', async () => {
      await practicePage.selectGender('female');
      await expect(practicePage.femaleRadio).toBeChecked();
      await expect(practicePage.maleRadio).not.toBeChecked();
    });
  });

  test('selects multiple day checkboxes', async () => {
    await test.step('Select and verify the requested days', async () => {
      await practicePage.selectDays(testData.days);
      for (const day of testData.days) {
        await expect(practicePage.dayCheckboxes[day]).toBeChecked();
      }
      await expect(practicePage.dayCheckboxes.sunday).not.toBeChecked();
    });
  });

  test('selects country and multiple colors', async () => {
    await test.step('Select options from the dropdown controls', async () => {
      await practicePage.selectCountry(testData.country);
      await practicePage.selectColors(testData.colors);
      await expect(practicePage.countryDropdown).toHaveValue(testData.country);
      expect(await practicePage.getSelectedColors()).toEqual(testData.colors);
    });
  });

  test('selects dates using the date pickers', async () => {
    await test.step('Choose today in both calendar widgets', async () => {
      const firstDate = await practicePage.selectCurrentDate(practicePage.datePicker);
      const secondDate = await practicePage.selectCurrentDate(practicePage.datePickerReadonly);
      expect(firstDate).not.toBe('');
      expect(secondDate).not.toBe('');
    });

    await test.step('Fill and verify the date range', async () => {
      await practicePage.fillDateRange(testData.dateRange.start, testData.dateRange.end);
      await expect(practicePage.startDateInput).toHaveValue(testData.dateRange.start);
      await expect(practicePage.endDateInput).toHaveValue(testData.dateRange.end);
    });
  });

  test('uploads single and multiple files', async () => {
    await test.step('Upload one in-memory text file', async () => {
      await practicePage.uploadSingleFile(testData.singleFile);
      await expect(practicePage.singleFileStatus).toContainText(testData.singleFile.name);
    });

    await test.step('Upload multiple in-memory text files', async () => {
      await practicePage.uploadMultipleFiles(testData.multipleFiles);
      for (const file of testData.multipleFiles) {
        await expect(practicePage.multipleFilesStatus).toContainText(file.name);
      }
    });
  });

  test('handles the simple alert', async () => {
    await test.step('Verify and accept the alert dialog', async () => {
      const dialog = await practicePage.triggerSimpleAlert();
      expect(dialog).toEqual({ type: 'alert', message: 'I am an alert box!' });
    });
  });

  test('handles the confirmation alert', async () => {
    await test.step('Verify and accept the confirmation dialog', async () => {
      const dialog = await practicePage.triggerConfirmationAlert();
      expect(dialog).toEqual({ type: 'confirm', message: 'Press a button!' });
      await expect(practicePage.alertResult).toHaveText('You pressed OK!');
    });
  });

  test('opens a new tab and popup windows', async () => {
    const popup = await test.step('Open and verify the new tab', async () => {
      const newPage = await practicePage.openNewTab();
      await expect(newPage).toHaveURL(/pavantestingtools\.com/);
      return newPage;
    });
    await popup.close();

    await test.step('Open and verify popup windows', async () => {
      const newPages = await practicePage.openPopupWindows();
      try {
        expect(newPages).toHaveLength(2);
        const urls = newPages.map((newPage) => newPage.url());
        expect(urls.some((url) => /playwright\.dev/.test(url))).toBe(true);
        expect(urls.some((url) => /selenium\.dev/.test(url))).toBe(true);
      } finally {
        await Promise.all(newPages.map((newPage) => newPage.close()));
      }
    });
  });

  test('validates a row in the static web table', async () => {
    await test.step('Verify the static table header and book row', async () => {
      expect(await practicePage.getStaticTableHeaders()).toEqual([
        'BookName',
        'Author',
        'Subject',
        'Price',
      ]);
      await expect(practicePage.getStaticBookRow('Learn Selenium')).toContainText(
        'Learn Selenium Amit Selenium 300',
      );
    });
  });
});
