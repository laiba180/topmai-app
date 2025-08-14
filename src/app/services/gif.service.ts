import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class GifService {

  constructor(private http: HttpClient) { }

  public getHomeGifs(): Promise<any> {
    return lastValueFrom(this.http.get(`https://api.tenor.com/v1/trending?key=UMH7AAOIAOP3`));
  }

  searchGIF(item): Promise<any> {
    return lastValueFrom(this.http.get(`https://api.tenor.com/v1/search?key=UMH7AAOIAOP3&tag=` + item));
  }

  hourlyTrends() {
    return this.http.get(`https://api.tenor.com/v1/autocomplete?type=trending&key=UMH7AAOIAOP3`);
  }
}
