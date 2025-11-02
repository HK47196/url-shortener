#!/bin/bash
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
	CREATE DATABASE urlshortener_test;
	GRANT ALL PRIVILEGES ON DATABASE urlshortener_test TO urlshortener;
EOSQL