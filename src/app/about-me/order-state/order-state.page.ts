import { Component, OnInit ,OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalController, NavController } from '@ionic/angular';
import { PublicationService } from 'src/app/services/publication.service';
import { ModalTrackingPage } from '../../chat/modal-tracking/modal-tracking.page';
import { ChatService, ChatMessage, UserInfo } from '../../services/chat.service';

@Component({
  selector: 'app-order-state',
  templateUrl: './order-state.page.html',
  styleUrls: ['./order-state.page.scss'],
})
export class OrderStatePage implements OnInit ,OnDestroy {
  public option;
  public id;
  public sell: any;
  public profileUrl: any;
  public payed = true;
  public shipped = false;
  public delivered = false;
  public shippedDate;
  public deliveredDate;
  public payedDate;
  public Devolution;
  public devolutionDate;
  countdown: string = '';
  interval: any;

  Status: any = [];

  showCountT: boolean = true;


  constructor
    (
      private modalController: ModalController,
      private router: Router,
      private activateRoute: ActivatedRoute,
      private api: PublicationService,
      private navCtrl: NavController,
      private chatServ: ChatService,

    ) { }

  ngOnInit() {
    this.option = this.activateRoute.snapshot.paramMap.get('option');
    this.id = this.activateRoute.snapshot.paramMap.get('id');
    this.getSell();
    this.startCountdown();

  }
  ngOnDestroy() {
    if (this.interval) {
      clearInterval(this.interval);
    }
  }
  startCountdown() {
    this.interval = setInterval(() => {
      const now = new Date();
      const targetDate = new Date(this.sell.DateTime);
      const difference = targetDate.getTime() - now.getTime(); // Diferencia en milisegundos

      if (difference > 0) {
        this.countdown = this.calculateTimeLeft(difference);
      } else {
        clearInterval(this.interval);
        this.countdown = '¡La cuenta regresiva ha terminado!';
      }
    }, 1000); // Actualiza cada segundo
  }

  calculateTimeLeft(difference: number): string {
    const days = Math.floor(difference / (1000 * 3600 * 24)); // Días
    const hours = Math.floor((difference % (1000 * 3600 * 24)) / (1000 * 3600)); // Horas
    const minutes = Math.floor((difference % (1000 * 3600)) / (1000 * 60)); // Minutos
    const seconds = Math.floor((difference % (1000 * 60)) / 1000); // Segundos

    return `${days} días ${hours} horas ${minutes} minutos ${seconds} segundos`;
  }
  getSell() {
    let data = {
      id: this.id
    }
    this.api.getSellById(data).subscribe((res: any) => {
      console.log(res)
      this.sell = res;
      if (this.option == "compras") {
        let id = this.sell.SellerId;
        this.getProfile(id);
      }
      else {
        let id = this.sell.BuyerId;
        this.getProfile(id);
      }
      if (this.sell.Devolution != null && this.sell.Devolution.length>0) {
        console.log("raro");

        for (var i = 0; i < this.sell.Devolution[0].DevolutionStatusChanges.length; ++i) {
          console.log("1");
          this.Status.push({ state: this.sell.Devolution[0].DevolutionStatusChanges[i].Status.Name, open: false, date: this.sell.Devolution[0].DevolutionStatusChanges[i].StartDate, payments: [], content: '', icon: 'arrow-undo-outline' })
        }
      }

      if (this.sell.StatusChanges !== null) {
        console.log("2");

        for (var i = 0; i < this.sell.StatusChanges.length; ++i) {
          if (this.sell.StatusChanges[i].StatusId === 1) {

            this.Status.push({ state: this.sell.StatusChanges[i].Status.Name, open: false, date: this.sell.StatusChanges[i].StartDate, payments: this.sell.Payments.reverse(), content: '', icon: 'card-outline' })

          } else if (this.sell.StatusChanges[i].StatusId === 9) {

            if (this.sell.SellRequest.WithShippment) {
              this.Status.push({ state: this.sell.StatusChanges[i].Status.Name, open: false, date: this.sell.StatusChanges[i].StartDate, payments: [], content: '', icon: 'checkmark-outline' })
            } else {
              this.Status.push({ state: 'Entregado', open: false, date: this.sell.StatusChanges[i].StartDate, payments: [], content: '', icon: 'people-outline' })
            }

          } else if (this.sell.StatusChanges[i].StatusId === 15) {

            this.Status.push({ state: this.sell.StatusChanges[i].Status.Name, open: false, date: this.sell.StatusChanges[i].StartDate, payments: [], content: '', icon: 'checkmark-done-outline' })

          } else if (this.sell.StatusChanges[i].StatusId === 3 || this.sell.StatusChanges[i].StatusId === 7) {

            this.Status.push({ state: this.sell.StatusChanges[i].Status.Name, open: false, date: this.sell.StatusChanges[i].StartDate, payments: [], content: '', icon: 'arrow-undo-outline' })

          } else {

            this.Status.push({ state: this.sell.StatusChanges[i].Status.Name, open: false, date: this.sell.StatusChanges[i].StartDate, payments: [], content: '', icon: 'card-outline' })

          }

          //this.updateCountdown();

        }

        this.Status.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
        console.log(this.Status)

        // payed
        let payed = this.sell.StatusChanges.filter((item) => {
          if (item.Status) {
            return item.Status.Name === 'Aceptada';
          }
          if (payed) {

          }
        }
        );
        if (payed.length > 0) {
          console.log("3");

          this.payed = true;
          this.payedDate = payed[0].StartDate;
        }
        // shipped
        let shipped = this.sell.StatusChanges.filter((item) => {
          if (item.Status) {
            return item.Status.Name === 'Enviada';
          }
        }
        );
        if (shipped.length > 0) {
          console.log("4");



          this.shipped = true;
          this.shippedDate = shipped[0].StartDate;
        }

        // delivered
        let delivered = this.sell.StatusChanges.filter((item) => {
          if (item.Status) {
            return item.Status.Name === 'Recibida';
          }
        }
        );
        if (delivered.length > 0) {
          console.log("5");

          this.delivered = true;
          this.deliveredDate = delivered[0].StartDate;
        }

        // devolucion
        if (this.sell.Devolution != null) {
          this.Devolution = true;
          this.devolutionDate = this.sell.Devolution[0].CreatedById;
        }

      }

    }, err => {
      console.log(err);
    })
    console.log("this.Status");

    console.log(this.Status);
    console.log("this.Status");

  }

  showCount(item) {
    if (item.open) {
      this.updateCountdown();
    }
  }

  updateCountdown() {

    var countDDate = new Date(),
      endday = new Date(this.sell.EstimatedDeliveryDate), days = 0;

    //countDDate.setDate(countDDate.getDate() - (countDDate.getDay() + 2)%7);
    //endday.setDate(countDDate.getDate() + days);
    endday.getTime();

    let countDiv = document.getElementById('countdown');

    console.log(countDiv)

    var x = setInterval(() => {
      var now = new Date().getTime();
      var daterest = endday.getTime() - now;
      var days = Math.floor(daterest / (1000 * 60 * 60 * 24)),
        hours = Math.floor((daterest % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes = Math.floor((daterest % (1000 * 60 * 60)) / (1000 * 60));
      //seconds = Math.floor((daterest % (1000 * 60)) / 1000);

      if (days < 0) {
        this.showCountT = false;
      } else {
        countDiv.innerHTML = days + " días " + hours + " horas " + minutes + " minutos";
      }
    }, 1000);
  }

  async getCalification(item) {
    /*let from: any;
    let to: any;
    if (this.option ==='compras') {
      // code...
    }
    let data = {
      "fromId": localStorage.getItem('uid'),
      "toId": this.toUser.uid,
      "sellId":item.sellId
    }
    await this.chatServ.getCalification(data).subscribe(
      (res: any) => {
        item.calificate = res;
      }, (err: any) => {
        console.log(err);
      }, () => {
        
      }
    );*/
  }

  getProfile(id) {

    this.api.getProfile(id).subscribe((res: any) => {
      console.log(res);
      this.profileUrl = res.result.ProfileUrl;
    }, err => {
      console.log(err);
    })
  }

  dismiss() {
    this.modalController.dismiss({
      dismissed: true
    });
  }

  goToProfile() {
    if (this.option == "compras") {
      this.router.navigate(['/home/seller-profile-model/' + this.sell.SellerId]);
    }
    else {
      this.router.navigate(['/home/seller-profile-model/' + this.sell.BuyerId]);
    }
  }

  goToPublication() {
    this.router.navigate(['/publication-detail/' + this.sell.PublicationId]);
  }

  goBack() {
    //this.router.navigate([`sells/${this.option}`]);
    this.navCtrl.back();
  }

  async getTracking() {
    const modal = await this.modalController.create({
      component: ModalTrackingPage,
      componentProps: { data: this.sell }
    });
    modal.onDidDismiss().then((data) => {

    });
    return await modal.present();
  }

}