import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Location } from '@angular/common';
import { PublicationService } from '../../services/publication.service';
import { UtilService } from '../../services/util.service';
import { AddBankaccountPage } from '../add-bankaccount/add-bankaccount.page';
import { Cuenta } from '../../interface/topmai.interface';

@Component({
    selector: 'app-bankaccounts-list',
    templateUrl: './bankaccounts-list.page.html',
    styleUrls: ['./bankaccounts-list.page.scss'],
})
export class BankaccountsListPage implements OnInit {

    cuentasBancarias: Cuenta[];
    selectedValue: any;
    noTieneCuentas = false;

    constructor(
        public modalController: ModalController,
        private service: PublicationService,
        private util: UtilService,
        private location: Location
    ) {
    }

    ngOnInit() {
        this.getBankAccount();
    }

    getBankAccount() {
        const data = { id: localStorage.getItem('uid') };

        this.service.getBankAccount(data).subscribe((res: any) => {
            this.cuentasBancarias = res;
            if (this.cuentasBancarias.length === 0) {
                this.noTieneCuentas = true;
                return;
            }
            for (const cuenta of this.cuentasBancarias) {
                cuenta.AccountNumber = cuenta.AccountNumber.slice(-4);
                if (cuenta.Active) {
                    this.selectedValue = cuenta.Id;
                }
            }
        }, error => {
            void this.util.presentToast(error?.error?.error);
        });
    }

    dismiss() {
        this.modalController.dismiss({
            dismissed: true
        });
    }

    async presentMoadlAgregarCuenta() {
        const modal = await this.modalController.create({
            component: AddBankaccountPage,
        });
        modal.onDidDismiss().then((data) => {
            console.log(data.data);
            if (data.data.dismissed === 1) {
                this.getBankAccount();
            }
        });
        return await modal.present();
    }

    async checkValue(ev) {
        console.log('este es el id del value de... no sé');
        console.log(ev.detail.value);
        await this.setPred(ev.detail.value);
    }

    goBack() {
        this.location.back();
    }

    async setPred(id: string) {
        // const data = {idBankAccount: id,};
        await this.util.loading18segundos('');
        this.service.editBankAccount(id).subscribe((res: any) => {
            this.util.closeLoading();
        }, error => {
            this.util.closeLoading();
            this.util.presentToast(error?.error?.error);
        });
    }


}
