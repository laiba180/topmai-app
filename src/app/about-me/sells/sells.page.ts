import { Component, OnInit } from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import { PublicationService } from '../../services/publication.service';
import { ApiService } from '../../services/api.service';
import { Location } from '@angular/common';

@Component({
  selector: 'app-sells',
  templateUrl: './sells.page.html',
  styleUrls: ['./sells.page.scss'],
})
export class SellsPage implements OnInit {

	selectedCategory: string = 'pendientes';
	array:any = [];
	itemsVirticale: any = [];
	band: number = 0;
	showEmpty1: boolean = false;
	showEmpty2: boolean = false;
  option = "enviadas";
  constructor(
  	private router: Router,
  	private publicationService: PublicationService,
  	private api: ApiService,
    private activateRoute:ActivatedRoute,
    private location: Location
  	) { }

  ngOnInit() {
    let opt = this.activateRoute.snapshot.paramMap.get('option');
    this.option = opt.toString();

    if(this.option !== 'ventas' && this.option !== 'compras')
    {
      this.option = 'compras';
    }
  	this.getSells();

  }

  ionViewWillEnter(){
    this.ngOnInit();
  }

  goBack(){
    this.location.back();
  }
  handleChange(option)
  {
    this.getSells();
  }

  goDetail(id)
  {
    this.router.navigate([`sell-detail/${id}/${this.option}`]);
  }

  getSells()
  {

    if(this.option == 'ventas')
    {
      console.log("Ventas")
      let data= {id: localStorage.getItem('uid')};
      console.log(data);
      this.publicationService.getSellsByProfileId(data).subscribe((res: any) => {
        console.log(res);
        this.array = res;

        this.showEmpty1 = this.array.length === 0 ;
      });
    }
  else
  {
    console.log("Recibidas")

    let data= {id: localStorage.getItem('uid')};
    this.publicationService.getBuysByProfileId(data).subscribe((res: any) => {
      console.log(res);
      this.array = res;

      this.showEmpty1 = this.array.length === 0 ;
    });

  };


  }
  segmentChanged(){

  }



}
