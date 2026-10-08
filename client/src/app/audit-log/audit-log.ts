import {
  Component,
  OnInit,
  inject,
  signal,
  computed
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

  currentPage =
    signal(1);

  pageSize =
    signal(10);

  actionFilter = '';

  dateFilter = '';

  user: any;

  private dataService =
    inject(DataService);


  constructor() {

    const storedUser =
      localStorage.getItem('user');

    if (storedUser) {

      this.user =
        JSON.parse(storedUser);

    }

  }


  // CALCULATE THE NUMBER OF PAGES NEEDED
  totalPages =
    computed(() => {

      return Math.max(
        1,
        Math.ceil(
          this.filteredLogs().length /
          this.pageSize()
        )
      );

    });


  // RETURN ONLY THE AUDIT LOGS FOR THE CURRENT PAGE
  paginatedLogs =
    computed(() => {

      const start =
        (
          this.currentPage() - 1
        ) *
        this.pageSize();

      const end =
        start +
        this.pageSize();

      return this.filteredLogs()
        .slice(
          start,
          end
        );

    });


  // LOAD AUDIT LOGS WHEN THE COMPONENT STARTS
  ngOnInit(): void {

    this.getAuditLogs();

  }


  // LOAD ALL AUDIT LOGS FROM THE SERVER
  getAuditLogs() {

    if (!this.user?.id) {

      return;

    }

    this.dataService
      .getAuditLogs(
        this.user.id
      )
      .subscribe({

        next: (logs: any[]) => {

          this.logs.set(logs);

          this.filteredLogs.set(
            logs
          );

          this.currentPage.set(1);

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

    this.currentPage.set(1);

  }


  // CLEAR ALL AUDIT LOG FILTERS
  clearFilters() {

    this.actionFilter = '';

    this.dateFilter = '';

    this.filteredLogs.set(
      this.logs()
    );

    this.currentPage.set(1);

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


  // MOVE TO THE PREVIOUS PAGE
  previousPage() {

    if (
      this.currentPage() > 1
    ) {

      this.currentPage.update(
        page =>
          page - 1
      );

    }

  }


  // MOVE TO THE NEXT PAGE
  nextPage() {

    if (
      this.currentPage() <
      this.totalPages()
    ) {

      this.currentPage.update(
        page =>
          page + 1
      );

    }

  }


  // CHANGE HOW MANY LOGS ARE SHOWN ON EACH PAGE
  changePageSize() {

    this.currentPage.set(1);

  }

}