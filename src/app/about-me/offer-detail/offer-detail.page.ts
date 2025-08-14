import { Component, OnInit ,OnDestroy} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PublicationService } from '../../services/publication.service';
import { ApiService } from '../../services/api.service';
import { NavController } from '@ionic/angular';
import { Location } from '@angular/common';

@Component({
  selector: 'app-offer-detail',
  templateUrl: './offer-detail.page.html',
  styleUrls: ['./offer-detail.page.scss'],
})
export class OfferDetailPage implements OnInit ,OnDestroy{
  band = 0;
  public offer: any;
  offerId;
  showEmpty1 = false;
  showEmpty2 = false;
  option = 'enviadas';
  profileUrl;
  userId;
  countdown: string = '';
  interval: any;
  constructor(
    private router: Router,
    private publicationService: PublicationService,
    private api: ApiService,
    private activateRoute: ActivatedRoute,
    private navController: NavController,
    private location: Location
  ) {}

  ngOnInit() {
    const opt = this.activateRoute.snapshot.paramMap.get('option');
    this.offerId = this.activateRoute.snapshot.paramMap.get('id');

    this.option = opt.toString();

    if (this.option !== 'enviadas' && this.option !== 'recibidas') {
      this.option = 'enviadas';
    }
    this.getSellOffer(this.offerId);

  }
  ngOnDestroy() {
    if (this.interval) {
      clearInterval(this.interval);
    }
  }
  startCountdown(time) {
    this.interval = setInterval(() => {
      const now = new Date();

      const targetDate = new Date(time);
      console.log(targetDate);
      const difference = targetDate.getTime() - now.getTime(); // Diferencia en milisegundos
      console.log("difference");
      console.log(difference);

      console.log("difference");

      if (difference > 0) {
        this.countdown = this.calculateTimeLeft(difference);
      } else {
        clearInterval(this.interval);
        this.countdown = '¡Ha expirado la oferta!';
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

  goBack() {
    this.location.back();
  }
  handleChange(option) {
    console.log(option);
    console.log(this.option);
    this.getSellOffer(this.offerId);
  }
  getSellOffer(id) {
    const data = {
      id,
    };

    this.publicationService.getSellRequest(data).subscribe(
      (data: any) => {
        console.log(data);
        this.offer = data;
        let id;

        if (this.offer.UserId === localStorage.getItem('uid')) {
          id = this.offer.publication.PublisherId;
        } else {
          id = this.offer.UserId;
        }
        this.api.getProfile(id).subscribe((res: any) => {
          this.profileUrl = res.result.ProfileUrl;
          this.userId = id;
        });
        this.startCountdown(this.offer.EndDateTime);

        console.log(this.offer);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  goToChat() {
    const uid = localStorage.getItem('uid');
    const data = {
      uidOne: uid,
      uidTwo: this.userId,
    };
    this.api.getChatId(data).subscribe((res: any) => {
      console.log(res);
      this.navController.navigateForward([
        `chat/one-chat/` + res.Id + `/` + this.userId,
      ]);
    });
  }

  goToProfile() {
    this.navController.navigateForward([
      `home/seller-profile-model/${this.userId}`,
    ]);
  }

  segmentChanged() {}
}
