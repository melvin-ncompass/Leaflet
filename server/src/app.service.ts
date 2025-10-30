import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class AppService {
  constructor(private dataSource: DataSource) {}

  // ========  Generic Helper Functions =========

  // Build SQL for vector tiles
  private buildTileSQL(table: string, layer: string, z: number, x: number, y: number): string {
    return `
      WITH mvtgeom AS (
        SELECT ST_AsMVTGeom(
          ST_Transform(geom, 3857),
          ST_TileEnvelope(${z}, ${x}, ${y}),
          extent => 4096,
          buffer => 64
        ) AS geom, *
        FROM ${table}
        WHERE ST_Transform(geom, 3857) && ST_TileEnvelope(${z}, ${x}, ${y})
      )
      SELECT ST_AsMVT(mvtgeom.*, '${layer}') AS tile FROM mvtgeom;
    `;
  }

  // Build SQL for bounding box
  private buildBoundsSQL(table: string): string {
    return `
      SELECT ST_Extent(ST_Transform(geom, 4326)) AS bbox FROM ${table};
    `;
  }

  // Build SQL for GeoJSON
  private buildGeoJSONSQL(table: string): string {
    return `
      SELECT jsonb_build_object(
        'type', 'FeatureCollection',
        'features', jsonb_agg(
          jsonb_build_object(
            'type', 'Feature',
            'geometry', ST_AsGeoJSON(ST_Transform(geom, 4326))::jsonb,
            'properties', to_jsonb(row) - 'geom'
          )
        )
      ) AS geojson
      FROM ${table} row;
    `;
  }

  // ======== Common Query Handlers =========

  async getTiles(table: string, layer: string, z: number, x: number, y: number): Promise<Buffer> {
    const sql = this.buildTileSQL(table, layer, z, x, y);
    const result = await this.dataSource.query(sql);
    return result[0]?.tile || Buffer.alloc(0);
  }

  async getBounds(table: string): Promise<string | null> {
    const sql = this.buildBoundsSQL(table);
    const result = await this.dataSource.query(sql);
    return result[0]?.bbox || null;
  }

  async getGeoJson(table: string): Promise<any> {
    const sql = this.buildGeoJSONSQL(table);
    const result = await this.dataSource.query(sql);
    return result[0]?.geojson || { type: 'FeatureCollection', features: [] };
  }

  // ========  Layer-Specific Wrappers =========

  // Points
  async getPointsTiles(params: { z: number; x: number; y: number }) {
    return this.getTiles('nyc_subway_stations', 'points_layer', params.z, params.x, params.y);
  }
  getPointsBounds() { return this.getBounds('nyc_subway_stations'); }
  getPointsGeoJson() { return this.getGeoJson('nyc_subway_stations'); }

  // Lines
  async getLinesTiles(params: { z: number; x: number; y: number }) {
    return this.getTiles('nyc_streets', 'lines_layer', params.z, params.x, params.y);
  }
  getLinesBounds() { return this.getBounds('nyc_streets'); }
  getLinesGeoJson() { return this.getGeoJson('nyc_streets'); }

  // Polygons
  async getPolygonsTiles(params: { z: number; x: number; y: number }) {
    return this.getTiles('nyc_census_blocks', 'polygons_layer', params.z, params.x, params.y);
  }
  getPolygonsBounds() { return this.getBounds('nyc_census_blocks'); }
  getPolygonsGeoJson() { return this.getGeoJson('nyc_census_blocks'); }
}
