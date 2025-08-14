import { Component, OnInit, ViewChild } from '@angular/core';
import { ModalController, NavParams, IonInput } from '@ionic/angular';
import { UntypedFormGroup, UntypedFormBuilder, Validators, UntypedFormControl } from '@angular/forms';
import { UtilService } from '../../services/util.service';
import { WalletService } from '../../services/wallet.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-confirm-pin',
  templateUrl: './confirm-pin.page.html',
  styleUrls: ['./confirm-pin.page.scss'],
})
export class ConfirmPinPage implements OnInit {

  amount = '0';
  public confirmPinForm: UntypedFormGroup;
  formErrors = {
    montoretiro1: '',
    montoretiro2: '',
    montoretiro3: '',
    montoretiro4: '',
    montoretiro5: '',
    montoretiro6: ''
  };

  @ViewChild('code1', { static: false }) code1: IonInput;
  @ViewChild('code2', { static: false }) code2: IonInput;
  @ViewChild('code3', { static: false }) code3: IonInput;
  @ViewChild('code4', { static: false }) code4: IonInput;
  @ViewChild('code5', { static: false }) code5: IonInput;
  @ViewChild('code6', { static: false }) code6: IonInput;

  montoretiro = '';

  band = 0;

  constructor(
    public modalController: ModalController,
    public navParam: NavParams,
    private util: UtilService,
    private wallet: WalletService,
    private builder: UntypedFormBuilder,
    private translate: TranslateService
  ) {
    this.amount = navParam.get('data');

    this.confirmPinForm = this.builder.group({
      montoretiro1: ['', [Validators.required]],
      montoretiro2: ['', [Validators.required]],
      montoretiro3: ['', [Validators.required]],
      montoretiro4: ['', [Validators.required]],
      montoretiro5: ['', [Validators.required]],
      montoretiro6: ['', [Validators.required]]
    });

    this.confirmPinForm.valueChanges.subscribe(data => this.onValueChanged(data));
    this.onValueChanged();
  }

  ngOnInit() {
    this.confirmPinForm.valueChanges.subscribe(values => {
      if (this.allFieldsFilled()) {
        this.confirm();
      }
    });
  }
  dismiss() {
    this.modalController.dismiss({
      dismissed: false
    });
  }

  confirm() {
    if (this.confirmPinForm.valid) {
      this.validatePin();
    } else {
      this.util.presentToast(this.translate.instant('INGRESA_PIN_SEGURIDAD'));
      this.validateAllFormFields(this.confirmPinForm);
    }
  }

  validatePin() {
    this.util.loading18segundos(this.translate.instant('VALIDANDO_PIN'));
    const pin = this.confirmPinForm.value.montoretiro1 + this.confirmPinForm.value.montoretiro2 + this.confirmPinForm.value.montoretiro3
      + this.confirmPinForm.value.montoretiro4 + this.confirmPinForm.value.montoretiro5 + this.confirmPinForm.value.montoretiro6;
    const data = {
      userId: localStorage.getItem('uid'),
      pin
    };

    this.wallet.validatePin(data).subscribe((res: any) => {
      this.util.closeLoading();
      this.modalController.dismiss({
        dismissed: true
      });
    }, error => {
      this.util.closeLoading();
      this.util.presentToast(error?.error?.error);
      this.code6.setFocus();
    });
  }

  onValueChanged(data?: any) {
    if (!this.confirmPinForm) { return; }
    const form = this.confirmPinForm;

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

  uno() {
    this.montoretiro = null;
    if (this.montoretiro == null) { this.montoretiro = '1'; } else { this.montoretiro = this.montoretiro + '1'; }
    this.inputRetiro();
  }
  dos() {
    this.montoretiro = null;
    if (this.montoretiro == null) { this.montoretiro = '2'; } else { this.montoretiro = this.montoretiro + '2'; }
    this.inputRetiro();
  }
  tres() {
    this.montoretiro = null;
    if (this.montoretiro == null) { this.montoretiro = '3'; } else { this.montoretiro = this.montoretiro + '3'; }
    this.inputRetiro();
  }
  cuatro() {
    this.montoretiro = null;
    if (this.montoretiro == null) { this.montoretiro = '4'; } else { this.montoretiro = this.montoretiro + '4'; }
    this.inputRetiro();
  }
  cinco() {
    this.montoretiro = null;
    if (this.montoretiro == null) { this.montoretiro = '5'; } else { this.montoretiro = this.montoretiro + '5'; }
    this.inputRetiro();
  }
  seis() {
    this.montoretiro = null;
    if (this.montoretiro == null) { this.montoretiro = '6'; } else { this.montoretiro = this.montoretiro + '6'; }
    this.inputRetiro();
  }
  siete() {
    this.montoretiro = null;
    if (this.montoretiro == null) { this.montoretiro = '7'; } else { this.montoretiro = this.montoretiro + '7'; }
    this.inputRetiro();
  }
  ocho() {
    this.montoretiro = null;
    if (this.montoretiro == null) { this.montoretiro = '8'; } else { this.montoretiro = this.montoretiro + '8'; }
    this.inputRetiro();
  }
  nueve() {
    this.montoretiro = null;
    if (this.montoretiro == null) { this.montoretiro = '9'; } else { this.montoretiro = this.montoretiro + '9'; }
    this.inputRetiro();
  }
  cero() {
    this.montoretiro = null;
    if (this.montoretiro == null) { this.montoretiro = '0'; } else { this.montoretiro = this.montoretiro + '0'; }
    this.inputRetiro();
  }

  punto() {
    this.montoretiro = null;
    if (this.montoretiro == null || this.montoretiro == '' || this.montoretiro == undefined) { } else { this.montoretiro = this.montoretiro + '.'; }
    this.inputRetiro();
  }

  borrar() {
    if (this.band > 0) {
      this.band = this.band - 1;
    }
    if (this.band == 5) {
      this.confirmPinForm.patchValue({ montoretiro6: '' });
    }
    if (this.band == 4) {
      this.confirmPinForm.patchValue({ montoretiro5: '' });
    }
    if (this.band == 3) {
      this.confirmPinForm.patchValue({ montoretiro4: '' });
    }
    if (this.band == 2) {
      this.confirmPinForm.patchValue({ montoretiro3: '' });
    }
    if (this.band == 1) {
      this.confirmPinForm.patchValue({ montoretiro2: '' });
    }
    if (this.band == 0) {
      this.confirmPinForm.patchValue({ montoretiro1: '' });
    }
  }

  inputRetiro() {
    if (this.confirmPinForm.value.montoretiro1.length < 1 && this.band == 0) {
      this.confirmPinForm.patchValue({ montoretiro1: this.montoretiro });
    }
    if (this.confirmPinForm.value.montoretiro1.length == 1 && this.confirmPinForm.value.montoretiro2.length < 1 && this.band == 1) {
      this.confirmPinForm.patchValue({ montoretiro2: this.montoretiro });
    }
    if (this.confirmPinForm.value.montoretiro1.length == 1 && this.confirmPinForm.value.montoretiro2.length == 1 && this.confirmPinForm.value.montoretiro3.length < 1 && this.band == 2) {
      this.confirmPinForm.patchValue({ montoretiro3: this.montoretiro });
    }
    if (this.confirmPinForm.value.montoretiro1.length == 1 && this.confirmPinForm.value.montoretiro2.length == 1 && this.confirmPinForm.value.montoretiro3.length == 1 && this.confirmPinForm.value.montoretiro4.length < 1 && this.band == 3) {
      this.confirmPinForm.patchValue({ montoretiro4: this.montoretiro });
    }
    if (this.confirmPinForm.value.montoretiro1.length == 1 && this.confirmPinForm.value.montoretiro2.length == 1 && this.confirmPinForm.value.montoretiro3.length == 1 && this.confirmPinForm.value.montoretiro4.length == 1 && this.confirmPinForm.value.montoretiro5.length < 1 && this.band == 4) {
      this.confirmPinForm.patchValue({ montoretiro5: this.montoretiro });
    }
    if (this.confirmPinForm.value.montoretiro1.length == 1 && this.confirmPinForm.value.montoretiro2.length == 1 && this.confirmPinForm.value.montoretiro3.length == 1 && this.confirmPinForm.value.montoretiro4.length == 1 && this.confirmPinForm.value.montoretiro5.length == 1 && this.confirmPinForm.value.montoretiro6.length < 1 && this.band == 5) {
      this.confirmPinForm.patchValue({ montoretiro6: this.montoretiro });
    }
    if (this.band < 6) {
      this.band = this.band + 1;
    }
  }
  allFieldsFilled(): boolean {
    return Object.values(this.confirmPinForm.controls).every(control => control.value && control.valid);
  }
}
