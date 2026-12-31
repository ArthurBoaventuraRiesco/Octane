package com.octane;

import com.octane.GarageModels.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/garage")
public class GarageController {
    private final GarageService garage;
    public GarageController(GarageService garage) { this.garage = garage; }

    @GetMapping public List<Build> all() { return garage.all(); }
    @GetMapping("/{id}") public Build find(@PathVariable String id) { return garage.find(id); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public Build save(@RequestBody @Valid SaveRequest request) { return garage.save(request); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) { garage.delete(id); }
}
