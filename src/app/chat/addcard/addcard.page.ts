import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { UntypedFormGroup, UntypedFormBuilder, Validators, UntypedFormControl } from '@angular/forms';
import { UtilService } from '../../services/util.service';
import { WalletService } from '../../services/wallet.service';
import { ModalController, AlertController } from '@ionic/angular';

declare let OpenPay;

@Component({
  selector: 'app-addcard',
  templateUrl: './addcard.page.html',
  styleUrls: ['./addcard.page.scss'],
})
export class AddcardPage implements OnInit {

  public uploadCardForm: UntypedFormGroup;
  public banks: any = [];

  formErrors = {
    number: '',
    securityCode: '',
    expirationMonth: '',
    expirationYear: '',
    fullName: ''
  };

  brand: any;

  constructor(
    public modalController: ModalController,
    private util: UtilService,
    private wallet: WalletService,
    private builder: UntypedFormBuilder,
    private alertController: AlertController,
    private location: Location
  ) {

    OpenPay.setId('mfz0rmrjpxpihzlwtimp');
    OpenPay.setApiKey('pk_e171200023254bd480d8037dc0c422ea');
    OpenPay.setSandboxMode(true);

    const deviceSessionId = OpenPay.deviceData.setup();
    console.log(deviceSessionId);

    this.uploadCardForm = this.builder.group({
      profileId: [localStorage.getItem('uid')],
      number: [null, [Validators.required, Validators.maxLength(16)]],
      securityCode: [null, [Validators.required, Validators.maxLength(4)]],
      expirationMonth: [null, [Validators.required, Validators.maxLength(2)]],
      expirationYear: [null, [Validators.required, Validators.maxLength(2)]],
      fullName: [null, [Validators.required]],
      type: [null]
    });

    this.uploadCardForm.valueChanges.subscribe(data => this.onValueChanged(data));
    this.onValueChanged();

    this.uploadCardForm.controls.number.valueChanges.subscribe(
      (selectedValue) => {
        let target = selectedValue;
        if (selectedValue.toString().length > 16) {
          this.uploadCardForm.patchValue({ number: selectedValue.substr(0, 16) });
          target = selectedValue.substr(0, 16);
          const tgt = OpenPay.card.validateCardNumber(target.toString());
          if (!tgt) {
            this.uploadCardForm.controls.number.setErrors({ incorrect: true });
          }
        }

        const yr = OpenPay.card.cardType(selectedValue);
        if (yr) {
          this.brand = yr;
        }
        console.log(yr);
        this.uploadCardForm.patchValue({ type: yr });
      }
    );
    this.uploadCardForm.controls.securityCode.valueChanges.subscribe(
      (selectedValue) => {
        let cvv = selectedValue;
        if (selectedValue.toString().length > 4) {
          this.uploadCardForm.patchValue({ cvc: selectedValue.substr(0, 4) });
          cvv = selectedValue.substr(0, 4);
        }
        const cv = OpenPay.card.validateCVC(cvv);
        if (!cv) {
          this.uploadCardForm.controls.securityCode.setErrors({ incorrect: true });
        }
      }
    );
    this.uploadCardForm.controls.expirationMonth.valueChanges.subscribe(
      (selectedValue) => {
        let month = selectedValue;
        if (selectedValue.toString().length > 2) {
          this.uploadCardForm.patchValue({ expirationMonth: selectedValue.substr(0, 2) });
          month = selectedValue.substr(0, 2);
        }
        const mt = OpenPay.card.validateExpiry(month, this.uploadCardForm.value.expirationYear);
        if (this.uploadCardForm.value.expirationYear != '') {
          if (!mt) {
            this.uploadCardForm.controls.expirationMonth.setErrors({ incorrect: true });
            this.uploadCardForm.controls.expirationYear.setErrors({ incorrect: true });
          } else {
            this.uploadCardForm.controls.expirationMonth.setErrors(null);
            this.uploadCardForm.controls.expirationYear.setErrors(null);
          }
        }
      }
    );
    this.uploadCardForm.controls.expirationYear.valueChanges.subscribe(
      (selectedValue) => {
        let year = selectedValue;
        if (selectedValue.toString().length > 4) {
          this.uploadCardForm.patchValue({ expirationYear: selectedValue.substr(0, 4) });
          year = selectedValue.substr(0, 4);
        }
        const yr = OpenPay.card.validateExpiry(this.uploadCardForm.value.expirationMonth, year);
        if (!yr) {
          this.uploadCardForm.controls.expirationMonth.setErrors({ incorrect: true });
          this.uploadCardForm.controls.expirationYear.setErrors({ incorrect: true });
        } else {
          this.uploadCardForm.controls.expirationMonth.setErrors(null);
          this.uploadCardForm.controls.expirationYear.setErrors(null);
        }
      }
    );

    //var deviceSessionId = OpenPay.deviceData.setup(this.uploadCardForm.value);
  }

  ngOnInit() {
  }

  goBack() {
    this.location.back();
  }

  createCard() {
    if (this.uploadCardForm.valid) {
      const data = this.uploadCardForm.value;
      console.log(data);
      this.util.loading18segundos('Guardando información...');
      this.wallet.cardCreate(data).subscribe((res: any) => {
        this.util.closeLoading();
        this.util.presentToast('Tarjeta agregada con éxito');
        this.location.back();
      }, error => {
        console.log(error);
        this.util.closeLoading();
        this.presentAlert(error.error.result.error);
      });
    } else {
      this.util.presentToast('Ingresa los campos de la tarjeta bancaria');
      this.validateAllFormFields(this.uploadCardForm);
    }
  }

  async presentAlert(error) {
    const alert = await this.alertController.create({
      cssClass: 'alert-adver',
      mode: 'ios',
      message: '<ion-icon name="alert-circle-outline"></ion-icon>' + error,
      buttons: ['OK'],
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
  }


  onValueChanged(data?: any) {
    if (!this.uploadCardForm) { return; }
    const form = this.uploadCardForm;

    for (const field in this.formErrors) {
      const control = form.get(field);
      this.formErrors[field] = '';
      if (control && control.dirty && !control.valid) {
        for (const key in control.errors) {
          this.formErrors[field] += true;
          console.log(key);
        }
      }
    }
  }

  validateAllFormFields(formGroup: UntypedFormGroup) {
    Object.keys(formGroup.controls).forEach(field => {
      const control = formGroup.get(field);
      if (control instanceof UntypedFormControl) {
        control.markAsDirty({ onlySelf: true });
        this.onValueChanged();
      } else if (control instanceof UntypedFormGroup) {
        this.validateAllFormFields(control);
      }
    });
  }
}
