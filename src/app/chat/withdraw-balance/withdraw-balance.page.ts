import { Component, OnInit } from '@angular/core';
import { WalletService } from '../../services/wallet.service';
import { UtilService } from '../../services/util.service';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { AlertController, ModalController, NavController } from '@ionic/angular';
import { AddBankaccountPage } from '../add-bankaccount/add-bankaccount.page';
import { ConfirmPinPage } from '../confirm-pin/confirm-pin.page';
import { StatusWithdrawPage } from '../status-withdraw/status-withdraw.page';
import { CreatePinPage } from '../../create-pin/create-pin.page';
import { Location } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';

@Component({
    selector: 'app-withdraw-balance',
    templateUrl: './withdraw-balance.page.html',
    styleUrls: ['./withdraw-balance.page.scss'],
})
export class WithdrawBalancePage implements OnInit {

    montoretiro = '';
    balance = 0;
    accounts: any = [];
    numerotarjeta = 0;
    viewAccount = {
        numero: '',
        alias: ''
    };
    // ============ NO SE USAN ==============
    mes = 0;
    ano = 0;
    metodos: any;

    public uploadUserForm: UntypedFormGroup;
    formErrors = {
        amount: ''
    };

    selectedBank: any;

    constructor(
        private util: UtilService,
        private wallet: WalletService,
        private builder: UntypedFormBuilder,
        private alertController: AlertController,
        private navCtrl: NavController,
        public modalController: ModalController,
        private location: Location,
        private translate: TranslateService


    ) {

        this.uploadUserForm = this.builder.group({
            profileId: [localStorage.getItem('uid')],
            movementTypeId: ['262f9c53-4c86-4110-9875-1cc427f6d893'],
            amount: [null, [Validators.required]],
            detail: ['']
        });

        this.uploadUserForm.valueChanges.subscribe(data => this.onValueChanged(data));
        this.onValueChanged();
    }

    ngOnInit() {
        this.getBankAccount();
        this.getSaldo();
        this.getMovement();
    }

    async getBankAccount() {
        const data = {
            id: localStorage.getItem('uid')
        };
        this.wallet.getBankAccount(data).subscribe((res: any) => {
            console.log(res);
            this.accounts = res;
            for (const element of this.accounts) {
                if (element.Active) {
                    this.viewAccount.numero = element.AccountNumber.slice(-4);
                    this.viewAccount.alias = element.AccountHolder;
                    this.selectedBank = element;
                    console.log(element);
                }
            }
        }, error => {
        });
    }

    async getSaldo() {
        const data =JSON.parse(localStorage.getItem('UserProfile'));
        const id=data.WalletId;

        this.wallet.getBalance(id).subscribe((res: any) => {
            if (res.isSuccess) {
                this.balance = res.result;
            }
        }, error => {
        });
    }

    showBankaccount() {
        this.navCtrl.navigateForward('bankaccounts-list');
    }

    inputRetiro() {
        this.uploadUserForm.patchValue({ amount: this.montoretiro });
    }

    withdrawAll() {
        this.montoretiro = this.balance.toString();
        this.uploadUserForm.patchValue({ amount: this.balance.toString() });
    }

    async getMovement() {
        const data = {};
        await this.wallet.getMovementType(data).subscribe((res: any) => {
            if (res.length > 0) {
                for (let i = 0; i < res.length; ++i) {
                    if (res[i].name == 'Output') {
                        this.uploadUserForm.patchValue({ movementTypeId: res[i].id });
                    }
                }
            }
        }, error => {
        });
    }

    sendMovement() {
        if (this.selectedBank) {
            this.uploadUserForm.patchValue({ detail: JSON.stringify(this.selectedBank) });
        }
        const data = this.uploadUserForm.value;
        console.log(data);
        this.util.loading18segundos(this.translate.instant('ENVIANDO_SOLICITUD'));
        this.wallet.withdraw(data).subscribe((res: any) => {
            this.util.closeLoading();
            this.confirmMovement();
        }, error => {
            this.util.closeLoading();
            this.presentAlert(error.error.result.error);
        });
    }

    async getCode() {
        if(this.accounts.length > 0){

        
        const data = {
            id: localStorage.getItem('uid')
        };
        await this.wallet.hasPin(data).subscribe((res: any) => {
            if (res) {
                this.validMovement();
            } else {
                this.createPin();
            }
        }, error => {
        });
         }else{
            this.presentAlert('AGREGUE_CUENTA_BANCARIA');

         }
    }

    async createPin() {
        const modal = await this.modalController.create({
            component: CreatePinPage,
        });

        modal.onDidDismiss().then((data) => {

        });

        return await modal.present();
    }

    async validMovement() {
        if (this.uploadUserForm.valid) {
            const modal = await this.modalController.create({
                component: ConfirmPinPage,
                componentProps: { data: this.uploadUserForm.value.amount },
                cssClass: 'my-model-class-pin'
            });
            modal.onDidDismiss().then((data) => {
                if (data.data.dismissed) {
                    this.sendMovement();
                }
            });
            return await modal.present();
        } else {
            this.util.presentToast(this.translate.instant('ENVIANDO_SOLICITUD'));
            this.validateAllFormFields(this.uploadUserForm);
        }
    }

    async confirmMovement() {
        const modal = await this.modalController.create({
            component: StatusWithdrawPage,
            componentProps: { price: this.uploadUserForm.value.amount, account: this.viewAccount }
        });
        modal.onDidDismiss().then((data) => {
            if (data.data.dismissed) {
                this.location.back();
            }
        });
        return await modal.present();
    }

    async presentAlert(errorKey: string) {
        const alert = await this.alertController.create({
            cssClass: 'alert-adver',
            mode: 'ios',
            message:  this.translate.instant(errorKey),
            buttons: ['OK'],
        });

        await alert.present();

        const { role } = await alert.onDidDismiss();
    }

    async addBank() {
        const modal = await this.modalController.create({
            component: AddBankaccountPage,
        });
        modal.onDidDismiss().then((data) => { 
            console.log(data.data);
            if (data.data.dismissed == 1) {
                this.getBankAccount();
            }
        });
        return await modal.present();
    }

    goBack() {
        this.location.back();
    }

    uno() {
        if (this.montoretiro == null) {
            this.montoretiro = '1';
        } else {
            this.montoretiro = this.montoretiro + '1';
        }
        this.inputRetiro();
    }

    dos() {
        if (this.montoretiro == null) {
            this.montoretiro = '2';
        } else {
            this.montoretiro = this.montoretiro + '2';
        }
        this.inputRetiro();
    }

    tres() {
        if (this.montoretiro == null) {
            this.montoretiro = '3';
        } else {
            this.montoretiro = this.montoretiro + '3';
        }
        this.inputRetiro();
    }

    cuatro() {
        if (this.montoretiro == null) {
            this.montoretiro = '4';
        } else {
            this.montoretiro = this.montoretiro + '4';
        }
        this.inputRetiro();
    }

    cinco() {
        if (this.montoretiro == null) {
            this.montoretiro = '5';
        } else {
            this.montoretiro = this.montoretiro + '5';
        }
        this.inputRetiro();
    }

    seis() {
        if (this.montoretiro == null) {
            this.montoretiro = '6';
        } else {
            this.montoretiro = this.montoretiro + '6';
        }
        this.inputRetiro();
    }

    siete() {
        if (this.montoretiro == null) {
            this.montoretiro = '7';
        } else {
            this.montoretiro = this.montoretiro + '7';
        }
        this.inputRetiro();
    }

    ocho() {
        if (this.montoretiro == null) {
            this.montoretiro = '8';
        } else {
            this.montoretiro = this.montoretiro + '8';
        }
        this.inputRetiro();
    }

    nueve() {
        if (this.montoretiro == null) {
            this.montoretiro = '9';
        } else {
            this.montoretiro = this.montoretiro + '9';
        }
        this.inputRetiro();
    }

    cero() {
        if (this.montoretiro == null) {
            this.montoretiro = '0';
        } else {
            this.montoretiro = this.montoretiro + '0';
        }
        this.inputRetiro();
    }

    punto() {
        if (this.montoretiro == null || this.montoretiro == '' || this.montoretiro == undefined) {
        } else {
            this.montoretiro = this.montoretiro + '.';
        }
        this.inputRetiro();
    }

    borrar() {
        this.montoretiro = this.montoretiro.slice(0, -1);
        this.inputRetiro();
    }

    onValueChanged(data?: any) {
        if (!this.uploadUserForm) {
            return;
        }
        const form = this.uploadUserForm;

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
