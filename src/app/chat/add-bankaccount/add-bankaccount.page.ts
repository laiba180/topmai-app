import { Component, OnInit } from '@angular/core';
import { UtilService } from '../../services/util.service';
import { WalletService } from '../../services/wallet.service';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { AlertController, ModalController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';

@Component({
    selector: 'app-add-bankaccount',
    templateUrl: './add-bankaccount.page.html',
    styleUrls: ['./add-bankaccount.page.scss'],
})
export class AddBankaccountPage implements OnInit {
    searchPlaceholder1: string = '';
    searchPlaceholder2: string = '';
    searchPlaceholder3: string = '';

    public uploadBankForm: UntypedFormGroup;
    public banks: any = [];

    formErrors = {
        bankId: '',
        accountNumber: '',
        accountHolder: '',
        alias: ''
    };

    constructor(
        public modalController: ModalController,
        private util: UtilService,
        private wallet: WalletService,
        private builder: UntypedFormBuilder,
        private alertController: AlertController,
        private translate: TranslateService
    ) {

        this.uploadBankForm = this.builder.group({
            userId: [localStorage.getItem('uid')],
            bankId: [null, [Validators.required]],
            //bankAccount: [null],
            accountNumber: [null, [Validators.required]],
            accountHolder: [null, [Validators.required]],
            alias: [null],
            active: [false]
        });

        this.uploadBankForm.valueChanges.subscribe(data => this.onValueChanged(data));
        this.onValueChanged();

        this.translate.get('INGRESE_NOMBRE').subscribe((translatedText: string) => {
            this.searchPlaceholder1 = translatedText;
          });
      
          // Escuchar cambios de idioma
          this.translate.onLangChange.subscribe(() => {
            this.translate.get('INGRESE_NOMBRE').subscribe((translatedText: string) => {
              this.searchPlaceholder1 = translatedText;
            });
          });

          this.translate.get('INGRESE_NUMERO_CUENTA').subscribe((translatedText: string) => {
            this.searchPlaceholder2 = translatedText;
          });
      
          // Escuchar cambios de idioma
          this.translate.onLangChange.subscribe(() => {
            this.translate.get('INGRESE_NUMERO_CUENTA').subscribe((translatedText: string) => {
              this.searchPlaceholder2 = translatedText;
            });
          });

          this.translate.get('INGRESE_ALIAS').subscribe((translatedText: string) => {
            this.searchPlaceholder3 = translatedText;
          });
      
          // Escuchar cambios de idioma
          this.translate.onLangChange.subscribe(() => {
            this.translate.get('INGRESE_ALIAS').subscribe((translatedText: string) => {
              this.searchPlaceholder3 = translatedText;
            });
          });
    }

    ngOnInit() {
        this.getBank();
    }

    getBank() {
        this.wallet.getBank().subscribe((res: any) => {
            this.banks = res;
            console.log(res);
            if (res) {
                this.uploadBankForm.patchValue({ bankId: this.banks[0].Id });
                //this.uploadBankForm.patchValue({bankAccount: this.banks[0].name});
            }
        }, error => {
            console.log(error);
        });
    }

    createBankAccount() {
        if (this.uploadBankForm.valid) {
            this.uploadBankForm.value.accountNumber = this.uploadBankForm.value.accountNumber.toString();
            const data = this.uploadBankForm.value;
            this.util.loading18segundos('Guardando información...');
            this.wallet.createBankAccount(data).subscribe((res: any) => {
                this.util.closeLoading();
                this.modalController.dismiss({
                    dismissed: 1
                });
            }, error => {
                this.util.closeLoading();
                this.presentAlert(error.error.result.error);
            });
        } else {
            this.util.presentToast('Ingresa los campos de la cuenta bancaria');
            this.validateAllFormFields(this.uploadBankForm);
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


    dismiss() {
        this.modalController.dismiss({
            dismissed: 0
        });
    }


    onValueChanged(data?: any) {
        if (!this.uploadBankForm) {
            return;
        }
        const form = this.uploadBankForm;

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
