package com.octane;

import com.octane.GarageModels.*;
import com.octane.SimulationModels.Tune;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.time.*;
import java.util.*;

@Service
public class GarageService {
    private final JdbcClient jdbc;
    private final VehicleCatalog catalog;
    private static final RowMapper<Build> MAPPER = (rs, n) -> new Build(
        rs.getString("id"), rs.getString("name"), rs.getString("vehicle_id"),
        new Tune(rs.getDouble("boost"), rs.getInt("fuel"), rs.getInt("ignition"),
            rs.getInt("cooling"), rs.getBoolean("intake"), rs.getBoolean("exhaust"),
            rs.getBoolean("intercooler")), rs.getObject("created_at", OffsetDateTime.class));

    public GarageService(JdbcClient jdbc, VehicleCatalog catalog) {
        this.jdbc = jdbc;
        this.catalog = catalog;
    }

    public Build save(SaveRequest request) {
        catalog.find(request.vehicleId());
        var id = UUID.randomUUID().toString();
        var t = request.tune();
        jdbc.sql("""
            insert into garage_builds (id,name,vehicle_id,boost,fuel,ignition,cooling,intake,exhaust,intercooler,created_at)
            values (:id,:name,:vehicle,:boost,:fuel,:ignition,:cooling,:intake,:exhaust,:intercooler,:created)
            """).param("id",id).param("name",request.name().trim()).param("vehicle",request.vehicleId())
            .param("boost",t.boost()).param("fuel",t.fuel()).param("ignition",t.ignition())
            .param("cooling",t.cooling()).param("intake",t.intake()).param("exhaust",t.exhaust())
            .param("intercooler",t.intercooler()).param("created",OffsetDateTime.now(ZoneOffset.UTC)).update();
        return find(id);
    }

    public List<Build> all() {
        return jdbc.sql("select * from garage_builds order by created_at desc, id").query(MAPPER).list();
    }

    public Build find(String id) {
        return jdbc.sql("select * from garage_builds where id = :id").param("id",id)
            .query(MAPPER).optional().orElseThrow(GarageService::missing);
    }

    public void delete(String id) {
        if (jdbc.sql("delete from garage_builds where id = :id").param("id",id).update() == 0) throw missing();
    }

    private static ResponseStatusException missing() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND,"Build not found");
    }
}
