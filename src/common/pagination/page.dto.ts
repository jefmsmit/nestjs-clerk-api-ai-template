import { ApiProperty } from '@nestjs/swagger';
import { Page } from './page.type';

export class PageDto<TDto, TSource = TDto> {
  constructor(page: Page<TSource>, mapper: (item: TSource) => TDto) {
    this.items = page.items.map(mapper);
    this.totalItems = page.totalItems;
    this.totalPages = page.totalPages;
    this.currentPage = page.currentPage;
    this.pageSize = page.pageSize;
  }

  @ApiProperty({ isArray: true })
  items: TDto[];

  @ApiProperty()
  totalItems: number;

  @ApiProperty()
  totalPages: number;

  @ApiProperty()
  currentPage: number;

  @ApiProperty()
  pageSize: number;
}
