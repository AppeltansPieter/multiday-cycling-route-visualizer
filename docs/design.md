# Multi-Day Cycling Tour Planner - Design

Model-Presentation-Controller architecture

## Model

- Stage - Contains route + waypoints
- Trip - 
- WayPoint - 

## Services

- GpxService - Create one or more `Stage`s from a gpx file.
- MapService - Managing MapLibre GL JS map instance: displaying and removing routes, waypoints

### Map Service

Because MapLibre loads map styles asynchronously, MapService should queue or guard layer/source calls until style.load / load is ready so early updates after initialize() don't get lost.