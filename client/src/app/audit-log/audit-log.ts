import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Navbar } from '../navbar/navbar';
import { DataService } from '../data';

@Component({
  selector: 'app-audit-log',
  imports: [
    Navbar,
    FormsModule
  ],
  templateUrl: './audit-log.html',
  styleUrl: './audit-log.css'
})
export class AuditLog implements OnInit {

  logs =
    signal<any[]>([]);

  filteredLogs =
    signal<any[]>([]);

  actionFilter = '';

  dateFilter = '';

  private dataService =
    inject(DataService);


  // LOAD AUDIT LOGS WHEN THE COMPONENT STARTS
  ngOnInit(): void {

    this.getAuditLogs();

  }


  // LOAD ALL AUDIT LOGS FROM THE SERVER
  getAuditLogs() {

    this.dataService
      .getAuditLogs()
      .subscribe({

        next: (logs: any[]) => {

          this.logs.set(logs);

          this.filteredLogs.set(
            logs
          );

        }

      });

  }


  // FILTER AUDIT LOGS BY ACTION AND DATE
  applyFilters() {

    let result =
      this.logs();


    if (this.actionFilter) {

      result =
        result.filter(
          log =>
            log.action ===
            this.actionFilter
        );

    }


    if (this.dateFilter) {

      result =
        result.filter(
          log =>
            log.date.startsWith(
              this.dateFilter
            )
        );

    }


    this.filteredLogs.set(
      result
    );

  }


  // CLEAR ALL AUDIT LOG FILTERS
  clearFilters() {

    this.actionFilter = '';

    this.dateFilter = '';

    this.filteredLogs.set(
      this.logs()
    );

  }


  // GET UNIQUE AUDIT ACTIONS FOR THE FILTER
  getActions() {

    return [
      ...new Set(
        this.logs().map(
          log =>
            log.action
        )
      )
    ];

  }

}