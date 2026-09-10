import {
  Component,
  OnInit,
  inject
} from '@angular/core';

import { Navbar } from '../navbar/navbar';
import { DataService } from '../data';

@Component({
  selector: 'app-audit-log',
  imports: [Navbar],
  templateUrl: './audit-log.html',
  styleUrl: './audit-log.css'
})
export class AuditLog implements OnInit {

  logs: any[] = [];

  private dataService =
    inject(DataService);


  ngOnInit(): void {

    this.getAuditLogs();

  }


  getAuditLogs() {

    this.dataService
      .getAuditLogs()
      .subscribe({

        next: (logs: any[]) => {

          this.logs = logs;

        }

      });

  }

}