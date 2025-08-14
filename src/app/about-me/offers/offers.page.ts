import { Component, OnInit } from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import { PublicationService } from '../../services/publication.service';
import { ApiService } from '../../services/api.service';
import { Location } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-offers',
  templateUrl: './offers.page.html',
  styleUrls: ['./offers.page.scss'],
})
export class OffersPage implements OnInit {

  selectedCategory: string = 'pendientes';
  array:any = {pendientes: [], aceptadas: [], rechazadas: []};
  itemsVirticale: any = [];
  band: number = 0;
  showEmpty1: boolean = false;
  showEmpty2: boolean = false;
  option = "enviadas";

  constructor(
    private location: Location,
    private router: Router,
    private publicationService: PublicationService,
    private api: ApiService,
    private activateRoute:ActivatedRoute,
    private translate: TranslateService

    ) { }

  ngOnInit() {
    let opt = this.activateRoute.snapshot.paramMap.get('option');
    this.option = opt.toString();

    if(this.option !== 'enviadas' && this.option !== 'recibidas')
    {
      this.option = 'enviadas';
    }
    this.getSellOffers();

  }

  ionViewWillEnter(){
    this.ngOnInit();
  }

  goBack(){
    this.location.back();
  }


handleChange(option: string) {
  console.log(option); // Valor original: 'recibidas' o 'enviadas'
  console.log(this.translate.instant(option.toUpperCase())); // Traducción del valor
  this.getSellOffers();
}

  goDetail(id)
  {
    this.router.navigate([`offer-detail/${id}/${this.option}`]);
  }

  getSellOffers()
  {
    this.array = {pendientes: [], aceptadas: [], rechazadas: []};


    if(this.option == 'enviadas')
    {
      console.log("Enviadas")
      let data= {id: localStorage.getItem('uid')};
      console.log(data);
      this.publicationService.getBuyOffersByUserId(data).subscribe((res: any) => {
        console.log("ofertas");

        console.log(res);
        console.log("ofertas");

        this.array["aceptadas"] = res.filter((item) => item.status.Name === 'Aceptada');
        this.array["pendientes"] = res.filter((item) => item.status.Name === 'Pendiente');
        this.array["canceladas"] = res.filter((item) => item.status.Name === 'Cancelada');
        console.log(this.array);
        this.showEmpty1 = this.array[this.selectedCategory].length === 0;
      });
    }
  else
  {
    console.log("Recibidas")

    let data= {id: localStorage.getItem('uid')};
    this.publicationService.getSellOffersByUserId(data).subscribe((res: any) => {
      console.log(res);

      this.array["aceptadas"] = res.filter((item) => item.status.Name === 'Confirmada');
      this.array["pendientes"] = res.filter((item) => item.status.Name === 'Pendiente');
      this.array["canceladas"] = res.filter((item) => item.status.Name === 'Cancelada');
      console.log(this.array);
      this.showEmpty1 = this.array[this.selectedCategory].length === 0;
    })

  };

  }

  segmentChanged()
  {
    this.showEmpty1 = this.array[this.selectedCategory].length === 0;

  }



}
