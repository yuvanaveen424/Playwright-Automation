const { logger } = require('../logs/frameworkLogger');

class TestAutomationPage {
  constructor(page) {
    this.page = page;

    this.pageHeading = page.getByRole('heading', { name: 'Automation Testing Practice' });
    this.nameInput = page.locator('#name');
    this.emailInput = page.locator('#email');
    this.phoneInput = page.locator('#phone');
    this.addressInput = page.locator('#textarea');

    this.maleRadio = page.locator('#male');
    this.femaleRadio = page.locator('#female');
    this.dayCheckboxes = {
      sunday: page.locator('#sunday'),
      monday: page.locator('#monday'),
      tuesday: page.locator('#tuesday'),
      wednesday: page.locator('#wednesday'),
      thursday: page.locator('#thursday'),
      friday: page.locator('#friday'),
      saturday: page.locator('#saturday'),
    };

    this.countryDropdown = page.locator('#country');
    this.colorsDropdown = page.locator('#colors');
    this.datePicker = page.locator('#datepicker');
    this.datePickerReadonly = page.locator('#txtDate');
    this.datePickerCalendar = page.locator('#ui-datepicker-div');
    this.startDateInput = page.locator('#start-date');
    this.endDateInput = page.locator('#end-date');

    this.singleFileInput = page.locator('#singleFileInput');
    this.singleFileForm = page.locator('#singleFileForm');
    this.singleFileStatus = page.locator('#singleFileStatus');
    this.multipleFilesInput = page.locator('#multipleFilesInput');
    this.multipleFilesForm = page.locator('#multipleFilesForm');
    this.multipleFilesStatus = page.locator('#multipleFilesStatus');

    this.simpleAlertButton = page.locator('#alertBtn');
    this.confirmationAlertButton = page.locator('#confirmBtn');
    this.alertResult = page.locator('#demo');
    this.newTabButton = page.getByRole('button', { name: 'New Tab' });
    this.popupWindowsButton = page.locator('#PopUp');

    this.staticTable = page.getByRole('table').filter({
      has: page.getByRole('columnheader', { name: 'BookName', exact: true }),
    });
  }

  async navigate() {
    logger.info('Navigating to the practice application');
    await this.page.goto('/');
  }

  async fillTextboxes({ name, email, phone, address }) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.phoneInput.fill(phone);
    await this.addressInput.fill(address);
    logger.info('Filled the data-entry text fields');
  }

  async selectGender(gender) {
    const radios = {
      female: this.femaleRadio,
      male: this.maleRadio,
    };
    const radio = radios[gender.toLowerCase()];
    if (!radio) {
      throw new Error(`Unknown gender radio button: ${gender}`);
    }
    await radio.check();
  }

  async selectDays(days) {
    for (const day of days) {
      const checkbox = this.dayCheckboxes[day.toLowerCase()];
      if (!checkbox) {
        throw new Error(`Unknown day checkbox: ${day}`);
      }
      await checkbox.check();
    }
  }

  async selectCountry(value) {
    await this.countryDropdown.selectOption(value);
  }

  async selectColors(values) {
    await this.colorsDropdown.selectOption(values);
  }

  async getSelectedColors() {
    return this.colorsDropdown.evaluate((select) =>
      Array.from(select.selectedOptions, (option) => option.value),
    );
  }

  async selectCurrentDate(datePicker = this.datePicker) {
    await datePicker.click();
    const today = this.datePickerCalendar.locator('.ui-datepicker-today a');
    await today.click();
    return datePicker.inputValue();
  }

  async fillDateRange(startDate, endDate) {
    await this.startDateInput.fill(startDate);
    await this.endDateInput.fill(endDate);
  }

  async uploadSingleFile(file) {
    await this.singleFileInput.setInputFiles(file);
    await this.singleFileForm.getByRole('button', { name: 'Upload Single File' }).click();
  }

  async uploadMultipleFiles(files) {
    await this.multipleFilesInput.setInputFiles(files);
    await this.multipleFilesForm.getByRole('button', { name: 'Upload Multiple Files' }).click();
  }

  async clickAndHandleDialog(button, accept = true) {
    const dialogPromise = this.page.waitForEvent('dialog').then(async (dialog) => {
      const result = { type: dialog.type(), message: dialog.message() };
      if (accept) {
        await dialog.accept();
      } else {
        await dialog.dismiss();
      }
      return result;
    });
    await button.click();
    return dialogPromise;
  }

  async triggerSimpleAlert() {
    return this.clickAndHandleDialog(this.simpleAlertButton);
  }

  async triggerConfirmationAlert(accept = true) {
    return this.clickAndHandleDialog(this.confirmationAlertButton, accept);
  }

  async openNewTab() {
    const popupPromise = this.page.waitForEvent('popup');
    await this.newTabButton.click();
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded');
    return popup;
  }

  async openPopupWindows() {
    const context = this.page.context();
    const popups = [];
    let resolvePopups;
    const popupsPromise = new Promise((resolve) => {
      resolvePopups = resolve;
    });
    const onPage = (popup) => {
      popups.push(popup);
      if (popups.length === 2) {
        resolvePopups(popups);
      }
    };

    context.on('page', onPage);
    try {
      await this.popupWindowsButton.click();
      const newPages = await popupsPromise;
      await Promise.all(newPages.map((popup) => popup.waitForLoadState('domcontentloaded')));
      return newPages;
    } finally {
      context.off('page', onPage);
    }
  }

  async getStaticTableHeaders() {
    return this.staticTable.getByRole('columnheader').allTextContents();
  }

  getStaticBookRow(bookName) {
    return this.staticTable.getByRole('row').filter({ hasText: bookName });
  }
}

module.exports = { TestAutomationPage };
