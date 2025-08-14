import {Injectable } from '@angular/core';
import {HubConnectionBuilder,HubConnection,HubConnectionState} from '@microsoft/signalr';
import { EventEmitter } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { HttpClient, HttpHeaders } from "@angular/common/http";

@Injectable({
    providedIn: "root"
  })
  
  export class SignalRService {
    public hubConnection: HubConnection;
    public hubConnectionState: HubConnectionState;
    public emitter:EventEmitter<string> = new EventEmitter();

    
    constructor(private http:HttpClient)
    {

    }



    

}