package com.octane;
import com.octane.SimulationModels.Vehicle;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.List;
@Service
public class VehicleCatalog {
    private final List<Vehicle> vehicles = List.of(
        new Vehicle("golf","Volkswagen Golf GTI","2.0 TSI EA888",230,350,6500,true,1370),
        new Vehicle("civic","Honda Civic Si","1.5 VTEC Turbo",200,260,6500,true,1330),
        new Vehicle("supra","Toyota Supra GR","3.0 B58",382,500,7000,true,1540),
        new Vehicle("corolla","Toyota Corolla 2.0","2.0 Dynamic Force",169,205,6600,false,1375));
    public List<Vehicle> all() { return vehicles; }
    public Vehicle find(String id) { return vehicles.stream().filter(v -> v.id().equals(id)).findFirst().orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Unknown vehicle")); }
}
