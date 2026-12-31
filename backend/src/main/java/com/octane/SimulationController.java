package com.octane;
import com.octane.SimulationModels.*;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
@RestController
@RequestMapping("/api/v1")
public class SimulationController {
    private final VehicleCatalog catalog;
    private final SimulationService simulator;
    public SimulationController(VehicleCatalog catalog, SimulationService simulator) { this.catalog=catalog; this.simulator=simulator; }
    @GetMapping("/health") public Map<String,String> health() { return Map.of("status","UP","model","educational-v1"); }
    @GetMapping("/vehicles") public List<Vehicle> vehicles() { return catalog.all(); }
    @GetMapping("/vehicles/{id}") public Vehicle vehicle(@PathVariable String id) { return catalog.find(id); }
    @PostMapping("/simulations") public Result simulate(@Valid @RequestBody Request request) { return simulator.simulate(catalog.find(request.vehicleId()),request.tune()); }
}
