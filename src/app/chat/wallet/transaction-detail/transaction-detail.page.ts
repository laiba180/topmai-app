import { Component, OnDestroy, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { WalletService } from '../../../services/wallet.service';
import { ActivatedRoute,Router } from '@angular/router';
import { GlobalEventService } from 'src/app/services/global-event.service';

@Component({
    selector: 'app-transaction-detail',
    templateUrl: './transaction-detail.page.html',
    styleUrls: ['./transaction-detail.page.scss'],
})
export class TransactionDetailPage implements OnInit, OnDestroy {

    chatsList: Array<any>;
    selectFilter = '1';
    movements: Array<any>;
    payments: Array<any>;
    dateSelect = new Date().toISOString();
    payment: any;
    type = '';
    isToMe: boolean;
    id: string;

    constructor(
        private location: Location,
        public event: GlobalEventService,
        private activateRoute: ActivatedRoute,
        private wallet: WalletService,
        private router: Router
    ) {
    }

    ngOnDestroy() {
    }

    async ngOnInit() {
        this.id = this.activateRoute.snapshot.paramMap.get('id');
        console.log(this.id);
        this.getDetails();
        const navigation = this.router.getCurrentNavigation();
        if (navigation?.extras.state) {
          this.payment = navigation.extras.state.transactionData;
          console.log("this.payment");

          console.log(this.payment);
          console.log("this.payment");
          const data= {id:this.id}
          const userId = localStorage.getItem('uid');  // Aquí debes obtener el ID del usuario autenticado
          if(userId!=this.payment.fromId){
              if(this.payment.clicked ==null){
                  await this.wallet.updateMessageClicked(data).subscribe((res: any) => {
                      console.log(res);
                     
                  }, error => {
                      console.log(error);
          
                  });
  
              }
            
  
          }

        } 
        
       
    }

    async getDetails() {
        await this.wallet.getTransactionById(this.id).subscribe((res: any) => {
            console.log("res");

            console.log(res);
            console.log("res");

            if (res.isSuccess) {
                this.payment = res.result;
            }
        }, error => {
            console.log(error);

        });
    }

    goBack() {
        this.location.back();
    }

    generatePDF() {
        const options = {
            documentSize: 'A4',
            type: 'share'
        };

        let data = '';
        data += '<h2>Topmai comprobante pago</h2>';
        data += '<p>Remitente : ' + this.payment.from.profileUrl + '</p>';
        data += '<p>Destinatario : ' + this.payment.to.profileUrl + '</p>';
        data += '<p>Fecha de creación : ' + this.payment.dateHour.toISOString('dd/MM/yyyy hh:mm') + '</p>';
        data += '<p>Fecha de acreditación : ' + this.payment.receiptDate.toISOString('dd/MM/yyyy hh:mm') + '</p>';
        data += '<p>Total pagado con comisiones : $' + this.payment.total + '</p>';
        if (this.payment.totalWithoutCommission !== null) {
            data += '<p>Total a acreditar destinatario : $' + this.payment.totalWithoutCommission + '</p>';
        }
        data += '<p>Estado : ' + this.payment.status.name + '</p>';
        // PDFGenerator.fromData(data, options).then((status) => {
        //     console.log(status);
        // }).catch((error) => {

        //     //alert(error);
        // }
        // );

    }

}
