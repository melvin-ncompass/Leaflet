import { Controller, Get, Param, Res, Header } from '@nestjs/common';
import { AppService } from './app.service';
import type { Response } from 'express';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // ============ POINTS: NYC Subway Stations ============
  @Get('points/tiles/:z/:x/:y.mvt')
  @Header('Content-Type', 'application/x-protobuf')
  async getPointsTiles(@Param() params, @Res() res: Response): Promise<void> {
    const buffer = await this.appService.getPointsTiles(params);
    res.send(buffer);
  }

  @Get('points/bounds')
  async getPointsBounds(@Res() res: Response): Promise<void> {
    const bbox = await this.appService.getPointsBounds();
    res.json({ bbox });
  }

  @Get('points/geojson')
  @Header('Content-Type', 'application/json')
  async getPointsGeoJson(@Res() res: Response): Promise<void> {
    const geojson = await this.appService.getPointsGeoJson();
    res.json(geojson);
  }

  // ============ LINES: NYC Streets ============
  @Get('lines/tiles/:z/:x/:y.mvt')
  @Header('Content-Type', 'application/x-protobuf')
  async getLinesTiles(@Param() params, @Res() res: Response): Promise<void> {
    const buffer = await this.appService.getLinesTiles(params);
    res.send(buffer);
  }

  @Get('lines/bounds')
  async getLinesBounds(@Res() res: Response): Promise<void> {
    const bbox = await this.appService.getLinesBounds();
    res.json({ bbox });
  }

  @Get('lines/geojson')
  @Header('Content-Type', 'application/json')
  async getLinesGeoJson(@Res() res: Response): Promise<void> {
    const geojson = await this.appService.getLinesGeoJson();
    res.json(geojson);
  }

  // ============ POLYGONS: NYC Census Blocks ============
  @Get('polygons/tiles/:z/:x/:y.mvt')
  @Header('Content-Type', 'application/x-protobuf')
  async getPolygonsTiles(@Param() params, @Res() res: Response): Promise<void> {
    const buffer = await this.appService.getPolygonsTiles(params);
    res.send(buffer);
  }

  @Get('polygons/bounds')
  async getPolygonsBounds(@Res() res: Response): Promise<void> {
    const bbox = await this.appService.getPolygonsBounds();
    res.json({ bbox });
  }

  @Get('polygons/geojson')
  @Header('Content-Type', 'application/json')
  async getPolygonsGeoJson(@Res() res: Response): Promise<void> {
    const geojson = await this.appService.getPolygonsGeoJson();
    res.json(geojson);
  }
}
